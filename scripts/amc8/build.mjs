import {readFile, writeFile} from "node:fs/promises";
import finals from "./finals.mjs";
const base = "public/content/amc8/";
const read = async path => JSON.parse(await readFile(base+path+".json","utf8"));
const save = (path,data) => writeFile(base+path+".json", JSON.stringify(data,null,2)+"\n");
const lessons = await Promise.all(Array.from({length:12},async (_,i)=>(await import("./"+(i+1)+".mjs")).default));
const plan = (await read("plan")).slice(0,4);
const topics = {};
const original = [[1,4,3,2,3],[7,7,8,7,7],[9,9,9,10,7],[1,1,11,4,1,9,3,11,4,9,2,11,8,5,9,7,9,7,2,10,7,2,7,8,2]];
for(const [i,t] of plan.entries()){
  const bank = await read("test-sets/"+t.testId);
  bank.questions.forEach((q,j)=>topics[q.id]=lessons[original[i][j]-1].title);
}
let seed=27127;
function shuffle(items) {
  const out=[...items];
  for(let i=out.length-1;i>0;i--){
    seed=seed*16807%2147483647;
    const j=seed%(i+1);
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
const range=n=>Array.from({length:n},(_,i)=>i);
const seen=new Set();
let tail="";
const slots = n=>{
  for(;;){
    const seq=shuffle(range(n).map(i=>i%5)).join("");
    if(/012|123|234|340|401|432|321|210|104|043|(.{1,4})\1\1|(.{2,4})\2/.test(tail+seq)) continue;
    tail=seq.slice(-4);
    return seq;
  }
};
const variants=lessons.map(l=>range(6).map(i=>l.questions(i+3,i+5,i+7,2*i+7)));
const forms = (topic,indices)=>indices.map(j=>[topic,j]);
async function bank(stage,day,items,variant,lesson) {
  const testId="amc8-27-"+stage.toLowerCase()+"-"+day;
  const title=lesson?.title ?? (stage==="Mock"?"Practice exam ":"Daily sprint ")+day;
  const task=stage==="Topic"?lesson.task:stage==="Review"?"Fresh problems · "+title:stage==="Mock"?"Full-length mixed practice":"Mixed mental math and reasoning";
  const conceptId=plan[0].conceptId;
  const key=slots(items.length);
  const questions=items.map(([i,j],index)=>{
    const finale=stage==="Mock" && index>=17 ? finals[day-2][index-17] : null;
    // Rotate values per problem, keeping different forms disjoint.
    const version=(variant+3*i+5*j+(i===2 && j===1 ? 2 : 0))%6;
    const [questionText,x,note]=finale ? finale.slice(1) : variants[i][version][j];
    if(!Number.isInteger(x)||seen.has(questionText)) throw Error(questionText);
    seen.add(questionText);
    const id=testId+"-"+(index+1);
    topics[id]=lessons[finale ? finale[0]-1 : i].title;
    const delta=Math.max(2,Math.round(Math.abs(x)/10));
    const unit=/digit of|Last digit|smallest digit/.test(questionText) ? 9
      : /weekday number/.test(questionText) ? 7
      : /remainder when|remainder does|remainder of|sum modulo/i.test(questionText) ? Number(questionText.match(/(?:by |modulo )(\d+)\D*$/)?.[1] ?? 11)-1
      : Infinity;
    const step=x>=100 && x%10===0 ? 10 : 1;
    const candidates=[x-step,x+step,x+delta,x-delta,x*2,Math.floor(x/2),...range(6).flatMap(k=>[x+(k+2)*step,x-(k+2)*step])];
    const choices=shuffle([...new Set(candidates)].filter(y=>y!==x&&(x<0||y>=0)&&y<=unit)).slice(0,4);
    if(choices.length!==4) throw Error(questionText);
    choices.splice(Number(key[index]),0,x);
    return {id,type:"multiple_choice",questionText,options:choices.map(String),correctAnswer:String(x),explanation:note+" Answer: "+x+".",answerType:"number",difficulty:j<5?"scaffold":j<10?"standard":"challenge",eligibleForMixed:false,tags:["amc8",topics[id]],skillTags:["conceptual"]};
  });
  plan.push({day,subject:"Math",stage,task,testId,conceptId,path:"content/amc8/test-sets/"+testId+".json",title,guide:stage==="Topic"?lesson.guide:""});
  await save("test-sets/"+testId,{testId,conceptId,title,description:task,questions});
}
for(const [i,l] of lessons.entries()){
  await bank("Topic",i+1,forms(i,range(15)),0,l);
  await bank("Review",i+1,forms(i,[i%5,5+i%5,5+(i+2)%5,10+i%5,10+(i+3)%5]),1,l);
}
// Rotate subjects within each difficulty band. No form repeats across new mocks.
const pools=range(3).map(d=>shuffle(range(5)).flatMap(j=>formsForBand(d,j)));
function formsForBand(d,j){return shuffle(range(12)).map(i=>[i,5*d+j]);}
for(let day=2;day<=5;day++) {
  const items=[...pools[0].splice(0,7),...pools[1].splice(0,10),...pools[2].splice(0,8)];
  await bank("Mock",day,items,2);
}
for(let day=1;day<=28;day++){
  const items=[0,0,1,1,2].map((d,k)=>[((day-1)*5+k*7)%12,5*d+((day-1)*2+k)%5]);
  await bank("Speed",day,items,3+Math.floor((day-1)/10));
}
const lines=async name=>(await readFile(new URL(name+".txt",import.meta.url),"utf8")).trim().split("\n");
async function extension(stage,day,title,guide,task,rows){
  const testId="amc8-27-"+stage.toLowerCase()+"-"+day;
  const conceptId=plan[0].conceptId;
  const key=slots(rows.length);
  const exam=stage==="Challenge";
  const questions=rows.map((line,index)=>{
    const [topic,questionText,correctAnswer,explanation]=line.split("|");
    const x=Number(correctAnswer);
    if(!Number.isInteger(x)||!explanation||seen.has(questionText)) throw Error(line);
    seen.add(questionText);
    const id=testId+"-"+(index+1);
    topics[id]=lessons[Number(topic)-1].title;
    const step=x>=1000?10:1;
    const pool=[...new Set([x-step,x+step,x*2,Math.floor(x/2),...range(6).flatMap(k=>[x+(k+2)*step,x-(k+2)*step])])];
    const options=shuffle(pool.filter(y=>y!==x&&(x<0?y<0:y>=0))).slice(0,4).map(String);
    options.splice(Number(key[index]),0,correctAnswer);
    return {id,type:"multiple_choice",questionText,options,correctAnswer,explanation,answerType:"number",
      difficulty:index<(exam?6:1)?"scaffold":index<(exam?15:3)?"standard":"challenge",
      eligibleForMixed:false,tags:["amc8",topics[id]],skillTags:["conceptual"]};
  });
  plan.push({day,subject:"Math",stage,task,testId,conceptId,path:"content/amc8/test-sets/"+testId+".json",title,guide});
  await save("test-sets/"+testId,{testId,conceptId,title,description:task,questions});
}
const advanced=await lines("advanced"), retry=await lines("retry"), exams=await lines("exams");
const coaching=await lines("coaching");
for(const i of range(5)){
  const [title,guide,example]=advanced[i*6].split("|");
  await extension("Advanced",i+1,title,guide,example,advanced.slice(i*6+1,i*6+6));
}
for(const [i,l] of lessons.entries()){
  await extension("Notebook",i+1,l.title,coaching[i],"Delayed practice: "+l.title,retry.slice(i*5,i*5+5));
}
for(const i of range(2)){
  await extension("Challenge",i+1,"Challenge exam "+(i+1),"","Mixed contest problems",exams.slice(i*25,i*25+25));
}
await save("topics",topics);
await save("plan",plan);
