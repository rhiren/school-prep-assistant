import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProgressSyncManager, SyncingStudentProfileService, type CloudProgressDocument, type ProgressSyncClient } from "../services/firebaseProgressSync";
import { DataTransferService, getProgressSnapshotLastModified, type ProgressSnapshot } from "../services/dataTransferService";
import { mergeProgressSnapshots } from "../services/progressMerge";
import { decodeProgress, encodeProgress } from "../services/syncCodec";
import { MemoryStorageService } from "../storage/memoryStorageService";
import { LocalStudentProfileService } from "../services/studentProfileService";
import { SessionRepository, StudentProfileRepository } from "../storage/repositories";
import { ProgressSyncPanel } from "../components/ProgressSyncPanel";
import { AppServicesProvider, createAppServices } from "../state/AppServicesProvider";
import type { TestSession } from "../domain/models";

const now="2026-12-06T12:00:00.000Z";
function session(id="session-1",studentId="student-1"):TestSession {
 return { id,studentId,mode:"concept",courseId:"course-3",conceptId:"concept-functions-on-graphs",conceptIds:["concept-functions-on-graphs"],questionIds:["q1","q2"],answers:{},currentQuestionIndex:0,status:"in_progress",createdAt:now,updatedAt:now };
}
function snapshot(sessions:TestSession[]):ProgressSnapshot {
 return {appVersion:"test",exportedAt:now,student:{studentId:sessions[0]?.studentId??"student-1",displayName:"Kashish"},data:{sessions,attempts:[],progress:[]}};
}
class Cloud implements ProgressSyncClient {
 data:ProgressSnapshot|null=null;
 fail=false;
 saveCalls=0;
 ready=true;
 isReady(){return this.ready;}
 async loadProgressFromCloud():Promise<CloudProgressDocument|null>{
  if(this.fail)throw Error("permission-denied");
  return this.data?{snapshot:this.data,appVersion:"test",syncedAt:now,lastModified:getProgressSnapshotLastModified(this.data)}:null;
 }
 async saveProgressToCloud(id:string,value:ProgressSnapshot){
  if(this.fail)throw Error("permission-denied");
  this.saveCalls++;this.data=this.data?mergeProgressSnapshots(value,this.data,id):value;
 }
}
const managers:ProgressSyncManager[]=[];
beforeEach(()=>localStorage.clear());
afterEach(()=>{managers.splice(0).forEach(m=>m.dispose());vi.useRealTimers();});
function manager(cloud:Cloud,transfer:DataTransferService,id=async()=>"student-1",storage?:MemoryStorageService){
 const value=new ProgressSyncManager(cloud,transfer,id,storage);managers.push(value);return value;
}

describe("sync reliability",()=>{
 it("unions work from two devices and preserves answer history without inventing attempts",()=>{
  const a=session(),b=session();
  a.answers.q1={questionId:"q1",response:"2",answeredAt:now};
  b.answers.q2={questionId:"q2",response:"3",answeredAt:now};
  a.answerHistory={q1:[{...a.answers.q1,previousResponse:null,inputMethod:"choice"}]};
  b.answerHistory={q2:[{...b.answers.q2,previousResponse:null,inputMethod:"choice"}]};
  const merged=mergeProgressSnapshots(snapshot([a]),snapshot([b,session("other")]),"student-1");
  expect(merged.data.sessions).toHaveLength(2);
  expect(Object.keys(merged.data.sessions.find(s=>s.id===a.id)!.answers)).toHaveLength(2);
  expect(merged.data.attempts).toHaveLength(0);
  expect(mergeProgressSnapshots(merged,merged,"student-1")).toEqual(merged);
 });
 it("refuses cross-student merges before writing and never reopens a submitted session",async()=>{
  const store=new MemoryStorageService(),transfer=new DataTransferService(store);
  await expect(transfer.mergeSyncedProgress(snapshot([session("x","other")]),"student-1")).rejects.toThrow();
  expect(await store.getAll("sessions")).toEqual([]);
  const a=session();a.status="submitted";
  const b={...session(),updatedAt:"2026-12-07T00:00:00Z"};
  expect(mergeProgressSnapshots(snapshot([a]),snapshot([b]),"student-1").data.sessions[0].status).toBe("submitted");
 });
 it("keeps answers saved during a cloud merge",async()=>{
  const store=new MemoryStorageService(),transfer=new DataTransferService(store),repo=new SessionRepository(store);
  const a=session(),b=session();a.answers.q1={questionId:"q1",response:"a",answeredAt:now};b.answers.q2={questionId:"q2",response:"b",answeredAt:now};
  await Promise.all([transfer.mergeSyncedProgress(snapshot([a]),"student-1"),repo.save(b)]);
  expect(Object.keys((await repo.get(a.id))!.answers)).toHaveLength(2);
 });
 it("retries a failed sync automatically and confirms actual server contents",async()=>{
  vi.useFakeTimers();
  const store=new MemoryStorageService(),transfer=new DataTransferService(store),cloud=new Cloud();
  await transfer.mergeSyncedProgress(snapshot([session()]),"student-1");
  const sync=manager(cloud,transfer);cloud.fail=true;
  await sync.initialize();
  expect(sync.getDetails("student-1")).toMatchObject({status:"error",pending:true,error:"permission-denied"});
  expect(await store.getAll("sessions")).toHaveLength(1);
  cloud.fail=false;
  await vi.advanceTimersByTimeAsync(2000);
  await sync.waitForIdle();
  expect(sync.getDetails("student-1")).toMatchObject({status:"synced",pending:false,completedTests:0,latestActivityAt:now});
  expect(cloud.data?.data.sessions).toHaveLength(1);
 });
 it("does not claim success when a cloud write is not reflected by the read-back",async()=>{
  const store=new MemoryStorageService(),transfer=new DataTransferService(store),cloud=new Cloud();
  await transfer.mergeSyncedProgress(snapshot([session()]),"student-1");
  cloud.saveProgressToCloud=async()=>{};
  const sync=manager(cloud,transfer);await sync.syncNow();
  expect(sync.getDetails("student-1").status).toBe("error");
  expect(sync.getDetails("student-1").confirmedAt).toBeUndefined();
 });
 it("pins queued work to the requested student even when the active profile changes",async()=>{
  const store=new MemoryStorageService(),profiles=new LocalStudentProfileService(new StudentProfileRepository(store),store);
  const first=await profiles.getActiveProfile(),second=await profiles.createProfile("Other");
  const transfer=new DataTransferService(store,profiles),cloud=new Cloud();
  await transfer.mergeSyncedProgress(snapshot([session("a",first.studentId)]),first.studentId);
  await profiles.setActiveStudent(second.studentId);
  const sync=manager(cloud,transfer,()=>profiles.getActiveStudentId(),store);
  await sync.syncNow(first.studentId);
  expect(cloud.data?.student?.studentId).toBe(first.studentId);
  expect((await profiles.getActiveProfile()).studentId).toBe(second.studentId);
 });
 it("compresses large progress snapshots and round-trips all saved evidence",()=>{
  const value=snapshot(Array.from({length:500},(_,i)=>({...session(`s${i}`),answers:{q1:{questionId:"q1",response:"A detailed response ".repeat(100),answeredAt:now}},understandingCheck:{priorPracticeAt:now,support:"independent" as const}})));
  expect(JSON.stringify(value).length).toBeGreaterThan(1_000_000);
  const payload=encodeProgress(value);
  expect(payload.length).toBeLessThan(100_000);
  expect(decodeProgress(payload).data).toEqual(value.data);
 });
 it("hides a remotely deleted profile but preserves its local work for recovery",async()=>{
  const store=new MemoryStorageService(),local=new LocalStudentProfileService(new StudentProfileRepository(store),store);
  const keep=await local.getActiveProfile(),removed=await local.createProfile("Old duplicate");
  await local.setActiveStudent(removed.studentId);
  await store.set("sessions",`${removed.studentId}:s`,session("s",removed.studentId));
  const save=vi.fn();
  const profiles=new SyncingStudentProfileService(local,{isReady:()=>true,listProfilesFromCloud:async()=>[removed,keep],saveProfileToCloud:save,deleteProfileFromCloud:async()=>{},getDeletedStudentIds:async()=>[removed.studentId]});
  expect((await profiles.listProfiles()).map(p=>p.studentId)).toEqual([keep.studentId]);
  expect((await profiles.getActiveProfile()).studentId).toBe(keep.studentId);
  expect(save.mock.calls.every(([p])=>p.studentId!==removed.studentId)).toBe(true);
  expect(await store.getAll("sessions")).toHaveLength(1);
 });
 it("retains an offline deletion until a later instance can send it",async()=>{
  const store=new MemoryStorageService(),local=new LocalStudentProfileService(new StudentProfileRepository(store),store);
  await local.getActiveProfile();const removed=await local.createProfile("Old duplicate");
  const client={isReady:()=>false,listProfilesFromCloud:async()=>[],saveProfileToCloud:async()=>{},deleteProfileFromCloud:vi.fn(async()=>{})};
  await new SyncingStudentProfileService(local,client).deleteProfile(removed.studentId);
  expect(localStorage.getItem("school-prep:pending-profile-deletes")).toContain(removed.studentId);
  client.isReady=()=>true;
  await new SyncingStudentProfileService(local,client).listProfiles();
  expect(client.deleteProfileFromCloud).toHaveBeenCalledWith(removed.studentId);
  expect(localStorage.getItem("school-prep:pending-profile-deletes")).toBe("[]");
 });
 it("shows a working manual action and separates confirmation from learning activity",async()=>{
  const store=new MemoryStorageService(),app=await createAppServices(store),cloud=new Cloud();
  const profile=await app.studentProfileService.getActiveProfile();
  const sync=manager(cloud,new DataTransferService(store,app.studentProfileService),async()=>profile.studentId,store);
  const syncNow=vi.spyOn(sync,"syncNow");
  app.progressSyncManager=sync;
  render(<AppServicesProvider services={app}><ProgressSyncPanel /></AppServicesProvider>);
  await userEvent.click(await screen.findByRole("button",{name:"Sync now"}));
  await waitFor(()=>expect(screen.getByText("Cloud copy confirmed")).toBeInTheDocument());
  expect(screen.getByText("Latest learning activity in cloud")).toBeInTheDocument();
  expect(screen.getByText("No activity recorded")).toBeInTheDocument();
  const calls=syncNow.mock.calls.length;
  fireEvent(window,new Event("online"));
  await waitFor(()=>expect(syncNow.mock.calls.length).toBeGreaterThan(calls));
  await sync.waitForIdle();
  const afterOnline=syncNow.mock.calls.length;
  fireEvent(window,new Event("focus"));
  await waitFor(()=>expect(syncNow.mock.calls.length).toBeGreaterThan(afterOnline));
  await sync.waitForIdle();
 });
});
