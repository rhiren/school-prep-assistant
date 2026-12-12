import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createDefaultContentRepository } from '../services/contentRepository';

type Item={id:string;questionText:string;options:string[];correctAnswer:string;difficulty:string;image?:{src:string;alt:string}};
const slugs=['informal-lines-best-fit','evaluate-linear-model-fit','linear-model-predictions'];
const root='public/content/math/course3';
const bank=(s:string,k:string):Item[]=>JSON.parse(readFileSync(`${root}/test-sets/course3-${s}-${k}.json`,'utf8')).questions;
const pairs=(s:string)=>[...s.matchAll(/\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)/g)].map(m=>[+m[1],+m[2]]);
const equations=(s:string)=>[...s.matchAll(/y = (-?\d+(?:\.\d+)?)x \+ (-?\d+(?:\.\d+)?)/g)].map(m=>[+m[1],+m[2]]);
const rule=(m:number,b:number)=>`y = ${m}x + ${b}`;
function take(t:string,re:RegExp){const m=t.match(re);if(!m)throw Error('Missing required givens');return m.slice(1).map(Number);}
function lineFrom(p:number[][]){expect(p).toHaveLength(2);const m=(p[1][1]-p[0][1])/(p[1][0]-p[0][0]);return [m,p[0][1]-m*p[0][0]];}
const total=(p:number[][],[m,b]:number[])=>p.reduce((sum,[x,y])=>sum+Math.abs(y-(m*x+b)),0);
const qualitative:Record<string,string>={
 'A cloud contains':'Positive, because the overall heights increase from left to right.',
 'A scatter plot of':'Summarize the overall trend and support approximate predictions.',
 'A proposed line for':'No; also check the distances and whether the line follows the overall pattern.',
 'Measurements start near':'A fitted line need not pass through the origin unless the situation or data justify that constraint.',
 'An unusually high verified':'Compare fits with and without that observation and report why it is unusual.',
 'A fitted line through':'20 is a model estimate; an actual new observation may differ.',
 'Every observation in a sample':'The line systematically underpredicts the observed heights.',
 'Two errors from a fitted':'No; both observations still have nonzero distance from the line.',
 'In order of increasing x':'A curved pattern may remain; the errors are not simply scattered around zero.',
 'A model fits':'Nothing definite about its accuracy there; good local fit does not guarantee distant predictions.',
 'From ':'An estimated duration, with actual duration possibly different.',
 'A model was fitted':'Extrapolation beyond the observed input range.',
 'A seedling model':'The arithmetic is possible, but extending early growth that far requires evidence that the model still applies.',
};

function expected(slug:string,t:string,options:string[]):string {
 const p=pairs(t),eqs=equations(t);
 if(slug==='informal-lines-best-fit') {
  if(t.startsWith('A fitted line has equation')) {expect(eqs).toHaveLength(1);const [x]=take(t,/at x = (\d+)/);return String(eqs[0][0]*x+eqs[0][1]);}
  if(t.startsWith('A cloud contains')) {expect(p).toHaveLength(4);expect(p[3][1]).toBeGreaterThan(p[0][1]);}
  if(t.startsWith('Two chosen points'))return String(lineFrom(p)[0]);
  if(t.startsWith('Compared with'))return `Move the line up about ${take(t,/about (\d+) units higher/)[0]} units.`;
  if(t.startsWith('A candidate line passes')) {const [m,b]=lineFrom(p);return rule(m,b);}
  if(t.startsWith('The data are')) {
   expect(p).toHaveLength(4);const [target]=take(t,/vertical error (\d+)/);
   const matches=options.filter(o=>equations(o).length===1&&total(p,equations(o)[0])===target);
   expect(matches).toHaveLength(1);return matches[0];
  }
  if(t.startsWith('Four observations')) {expect(p).toHaveLength(5);const [m,b]=lineFrom([p[0],p[3]]);expect(p.slice(0,4).every(([x,y])=>y===m*x+b)).toBe(true);return rule(m,b);}
  if(t.startsWith('Observations are')) {expect(p).toHaveLength(3);expect(eqs).toHaveLength(2);const a=total(p,eqs[0]),b=total(p,eqs[1]);expect(a).toBeLessThan(b);return `A; its total is ${a}, while B has total ${b}.`;}
  if(t.startsWith('A cloud follows')) {expect(p).toHaveLength(4);expect(p.slice(1).map((v,i)=>v[1]-p[i][1])).toEqual([1,3,5]);return 'Equal input steps have increasingly large output changes, suggesting curvature.';}
  if(t.startsWith('A fitted line is required')) {expect(p).toHaveLength(1);const [,m]=take(t,/slope is changed from (\d+) to (\d+)/);return String(p[0][1]-m*p[0][0]);}
 }
 if(slug==='evaluate-linear-model-fit') {
  if(t.startsWith('For the model')) {expect(eqs).toHaveLength(1);const [x]=take(t,/at x = (\d+)/);return String(eqs[0][0]*x+eqs[0][1]);}
  if(t.startsWith('An observation')) {expect(p).toHaveLength(1);expect(eqs).toHaveLength(1);const error=p[0][1]-(eqs[0][0]*p[0][0]+eqs[0][1]);return String(t.includes('absolute')?Math.abs(error):error);}
  if(t.startsWith('Compare the point')) {expect(p).toHaveLength(1);expect(eqs).toHaveLength(1);const d=p[0][1]-(eqs[0][0]*p[0][0]+eqs[0][1]);expect(d).toBe(1);return '1 unit above the line.';}
  if(t.startsWith('At one input')) {const [predicted,observed]=take(t,/predicts (\d+) and the observation is also (\d+)/);return String(Math.abs(observed-predicted));}
  if(t.startsWith('For y =')) {expect(eqs).toHaveLength(1);expect(p).toHaveLength(4);return String(p.filter(([x,y])=>y>eqs[0][0]*x+eqs[0][1]).length);}
  if(t.startsWith('Three observed-minus')) {const values=take(t,/are \+(\d+), (-\d+), and \+(\d+)/);return String(values.reduce((s,v)=>s+Math.abs(v),0));}
  if(t.startsWith('Model A has errors')) {const a=take(t,/A has errors \+(\d+), (-\d+), \+(\d+), (-\d+)/),b=take(t,/B has \+(\d+), (-\d+), \+(\d+), (-\d+)/);expect(a.reduce((s,v)=>s+Math.abs(v),0)).toBeLessThan(b.reduce((s,v)=>s+Math.abs(v),0));return 'A; adding error magnitudes gives the smaller total.';}
  if(t.startsWith('Five absolute errors')) {const a=take(t,/are (\d+), (\d+), (\d+), (\d+), and (\d+)/);return String(a.reduce((s,v)=>s+v,0)/a.length);}
  if(t.startsWith('On four ordinary')) {const [a,b,last]=take(t,/A has error distance (\d+) each and B has distance (\d+) each.*A has distance (\d+)/);expect(4*a+last).toBeGreaterThan(4*b);expect(4*a).toBeLessThan(4*b);return 'Before: B. After: A.';}
  if(t.startsWith('An absolute prediction'))return String(take(t,/error is (\d+) centimeters/)[0]/100);
 }
 if(slug==='linear-model-predictions') {
  if(t.startsWith('A fitted model')) {
   expect(eqs).toHaveLength(1);const [m,b]=eqs[0];
   return t.includes('For what input')?String((take(t,/output (\d+)\?/)[0]-b)/m):String(m*take(t,/at x = (\d+)/)[0]+b);
  }
  if(t.startsWith('A tank model')) {const [b,m,x]=take(t,/V = (\d+) - (\d+)t.*after (\d+) minutes/);return String(b-m*x);}
  if(t.startsWith('A fitted cost rule')) {const [m,b,x]=take(t,/C = (\d+)h \+ (\d+).*at h = (\d+)/);return String(m*x+b);}
  if(t.startsWith('A model predicts'))return String(Math.round(take(t,/predicts (\d+\.\d+) visitors/)[0]));
  if(t.startsWith('Measurements were')) {expect(eqs).toHaveLength(1);const [x]=take(t,/input x = (\d+)/);return String(eqs[0][0]*x+eqs[0][1]);}
  if(t.startsWith('A model was fitted')) {const [lo,hi,x]=take(t,/from (\d+) through (\d+).*x = (\d+)/);expect(x).toBeGreaterThan(hi);expect(hi).toBeGreaterThan(lo);}
  if(t.startsWith('A distance model')) {const [m,b,s]=take(t,/D = (\d+)t \+ (\d+).*at (\d+) seconds/);return String(m*s/60+b);}
  if(t.startsWith('Two chosen points')) {const [m,b]=lineFrom(p);return String(m*take(t,/at x = (\d+)/)[0]+b);}
  if(t.startsWith('For planning')) {const [m,b,budget]=take(t,/C = (\d+)v \+ (\d+).*budget of \$(\d+)/);return String(Math.floor((budget-b)/m));}
  if(t.startsWith('Two cost models')) {const [ma,ba,mb,bb]=take(t,/A = (\d+)h \+ (\d+) and B = (\d+)h \+ (\d+)/);return String(Math.floor((ba-bb)/(mb-ma))+1);}
  if(t.startsWith('A temperature model')) {const [b,m,threshold]=take(t,/T = (\d+) - (\d+)h.*below (\d+)/);return String(Math.floor((b-threshold)/m)+1);}
  if(t.startsWith('A planning model')) {expect(eqs).toHaveLength(1);const [x,allowance]=take(t,/At x = (\d+).*allowance of (\d+)/);return String(eqs[0][0]*x+eqs[0][1]-allowance);}
 }
 for(const [prefix,answer] of Object.entries(qualitative))if(t.startsWith(prefix))return answer;
 throw Error(`Unverified prompt: ${t}`);
}

function validate(slug:string,q:Item) {
 expect(q.correctAnswer,q.id).toBe(expected(slug,q.questionText,q.options));
 expect(new Set(q.options).size,q.id).toBe(4);expect(q.options.filter(v=>v===q.correctAnswer)).toHaveLength(1);
 if(/^-?\d+(\.\d+)?$/.test(q.correctAnswer))expect(q.options.every(v=>/^-?\d+(\.\d+)?$/.test(v)),q.id).toBe(true);
 if(q.correctAnswer.startsWith('y ='))expect(q.options.every(v=>equations(v).length===1),q.id).toBe(true);
}

function diagram(q:Item) {
 if(!q.image)return;
 const doc=new DOMParser().parseFromString(readFileSync(`public/${q.image.src}`,'utf8'),'image/svg+xml');
 expect(doc.querySelector('parsererror')).toBeNull();
 const xt=[...doc.querySelectorAll('text[data-axis="x"]')],yt=[...doc.querySelectorAll('text[data-axis="y"]')];
 const val=(e:Element)=>Number(e.textContent),attr=(e:Element,key:string)=>Number(e.getAttribute(key));
 const sx=(attr(xt[1],'x')-attr(xt[0],'x'))/(val(xt[1])-val(xt[0]));
 const sy=(attr(yt[0],'y')-attr(yt[1],'y'))/(val(yt[1])-val(yt[0]));
 const X=(x:number)=>(x-attr(xt[0],'x'))/sx,Y=(y:number)=>(attr(yt[0],'y')-5-y)/sy;
 const actual=[...doc.querySelectorAll('circle')].map(c=>[X(attr(c,'cx')),Y(attr(c,'cy'))]);
 const data=pairs(q.image.alt);expect(actual).toHaveLength(data.length);
 actual.forEach((p,i)=>p.forEach((v,j)=>expect(v).toBeCloseTo(data[i][j],8)));
 const stated=pairs(q.questionText);
 if(q.questionText.startsWith('An observation')) {
  expect(stated).toHaveLength(1);expect(data).toContainEqual(stated[0]);
  const [m,b]=equations(q.questionText)[0];
  for(const point of data.filter(p=>p[0]!==stated[0][0]))expect(point[1]).toBe(m*point[0]+b);
 } else if(stated.length)expect(data).toEqual(stated);
 const line=doc.querySelector('line[data-model="reference"]');
 if(line) {
  const label=[...doc.querySelectorAll('text')].map(e=>e.textContent).find(t=>t?.startsWith('y ='))!;
  const eq=equations(label)[0];expect(equations(q.questionText)).toContainEqual(eq);expect(equations(q.image.alt)).toEqual([eq]);
  const x1=X(attr(line,'x1')),y1=Y(attr(line,'y1')),x2=X(attr(line,'x2')),y2=Y(attr(line,'y2'));
  expect((y2-y1)/(x2-x1)).toBeCloseTo(eq[0],8);expect(y1-eq[0]*x1).toBeCloseTo(eq[1],8);
 }
}

describe('Unit 6 linear model release',()=>{
 it('independently verifies all 210 answers and matching plotted lines',()=>{
  let count=0,images=0;
  for(const slug of slugs)for(const kind of ['core','review'])for(const q of bank(slug,kind)){validate(slug,q);diagram(q);count++;if(q.image)images++;}
  expect(count).toBe(210);expect(images).toBeGreaterThan(40);
 });
 it('rejects swapped answers, missing model givens, wrong option types, and diagram equation mismatches',()=>{
  const slug=slugs[0],q=bank(slug,'core')[0];
  expect(()=>validate(slug,{...q,correctAnswer:q.options.find(v=>v!==q.correctAnswer)!})).toThrow();
  expect(()=>validate(slug,{...q,questionText:'A fitted line has equation missing. What height does it predict?'})).toThrow();
  expect(()=>validate(slug,{...q,options:[q.correctAnswer,'(2, 8)','y = 2x + 2','above']})).toThrow();
  expect(()=>diagram({...q,questionText:q.questionText.replace('2x','9x')})).toThrow();
 });
 it('preserves fresh review prompts, staged difficulty, balance, and no repeated answer blocks',()=>{
  for(const slug of slugs) {
   const core=bank(slug,'core'),review=bank(slug,'review');expect(core).toHaveLength(50);expect(review).toHaveLength(20);
   expect(review.every(q=>!core.some(c=>c.questionText===q.questionText))).toBe(true);
   for(const questions of [core,review]) {
    const ranks=questions.map(q=>['scaffold','standard','challenge'].indexOf(q.difficulty));expect(ranks).toEqual([...ranks].sort());
    const keys=questions.map(q=>q.options.indexOf(q.correctAnswer));
    const counts=[0,1,2,3].map(v=>keys.filter(k=>k===v).length);expect(Math.max(...counts)-Math.min(...counts)).toBeLessThanOrEqual(1);
    for(let k=2;k<=4;k++)for(let i=0;i+2*k<=keys.length;i++)expect(keys.slice(i,i+k)).not.toEqual(keys.slice(i+k,i+2*k));
   }
  }
 });
 it('loads all three complete packs and their distinct visual tutorials',async()=>{
  const repo=await createDefaultContentRepository();
  for(const slug of slugs) {
   expect((await repo.getTutorialContent(`concept-${slug}`))!.length).toBeGreaterThan(3000);
   expect((await repo.getTestSetsForConcept(`concept-${slug}`))).toHaveLength(2);
   for(const kind of ['core','review']) {
    const questions=await repo.getQuestionsForTestSet(`course3-${slug}-${kind}`);
    expect(questions).toHaveLength(kind==='core'?50:20);
    for(const q of questions)expect(q.image).toEqual(bank(slug,kind).find(raw=>raw.id===q.id)!.image);
   }
  }
 });
});
