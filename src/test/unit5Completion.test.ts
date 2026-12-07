import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";

type Item={id:string;questionText:string;correctAnswer:string;options:string[]};
const slugs=['rate-change-initial-value','interpret-linear-functions-context','volume-cylinders','unit-5-mixed-review'];
const root='public/content/math/course3';
const bank=(s:string,k:string):Item[]=>JSON.parse(readFileSync(`${root}/test-sets/course3-${s}-${k}.json`,'utf8')).questions;
const nums=(t:string)=>(t.match(/-?\d+(?:\.\d+)?/g)??[]).map(Number);
const pairs=(t:string)=>[...t.matchAll(/\((-?\d+), (-?\d+)\)/g)].map(m=>[+m[1],+m[2]]);
const slope=(a:number[],b:number[])=>(b[1]-a[1])/(b[0]-a[0]);
function capture(t:string,r:RegExp){const m=t.match(r);if(!m)throw Error('Missing required givens');return m.slice(1).map(Number);}
const fixed:Record<string,string>={
 'A tank model is V =':'The volume decreases by 3 liters each minute.',
 'A rental has equation':'Rate: dollars per hour; initial value: dollars.',
 'A sensor records':'The modeled temperature at t = 0, not necessarily the first recorded temperature.',
 'Plan A charges':'A has the smaller rate but the larger initial value.',
 'A taxi fare is':'The fixed charge before distance is added.',
 'A club charges':'Nonnegative whole numbers.',
 'A candle has height':'It slopes downward because the height decreases over time.',
 'A tank model is V = DOMAIN':'The prediction is outside the physical domain of the draining model.',
 'A distance graph uses':'A distance increase of 4 kilometers per hour.',
 'A parking charge':'A continuous line segment over inputs 0 through 5.',
 'A phone plan charges':'It charges extra for the first 2 GB even though those are included.',
 'A model predicts plant':'The formula can be evaluated, but its accuracy at week 40 is not established.',
 'A cylindrical box':'Cubic centimeters.',
 'A student finds the volume':'It is four times the correct volume.',
 'A relation contains':'No; one input is assigned two different outputs.',
 'A mapping sends':'Yes; different inputs may share one output.',
 'For every real input':'No; equal input steps can have unequal output changes.',
 'Function A is':'A has the higher initial value; B has the higher rate.',
 'A graph contains an open':'5; only the solid point is included.',
 'Measured points':'No; a nonlinear function could agree at those measured inputs.',
};

// Answers are derived from the published prompt; no generator fixtures are imported.
function expected(slug:string,t:string):string {
 const n=nums(t),p=pairs(t);
 if(slug==='rate-change-initial-value') {
  if(t.startsWith('In y ='))return String(n[0]);
  if(t.startsWith('A savings model'))return String(n[1]);
  if(t.startsWith('A straight graph')||t.startsWith('A linear table')||t.startsWith('A line contains')) {if(p.length!==2)throw Error('Missing points');return String(slope(p[0],p[1]));}
  if(t.startsWith('Every input'))return `Rate 0; initial value ${n[0]}.`;
  if(t.startsWith('A linear function has rate'))return String(n[1]-n[0]*n[2]);
  if(t.startsWith('A pump adds'))return String(n[0]/n[1]);
  if(t.startsWith('A steady drain')) {const [y1,x1,y2,x2]=capture(t,/leaves (\d+) liters at minute (\d+) and (\d+) liters at minute (\d+)/);return String(y1-(y2-y1)/(x2-x1)*x1);}
  if(t.startsWith('A machine produces'))return String(n[0]/(n[1]*60));
  if(t.startsWith('A linear model has')) {const [y1,x1,y2,x2]=capture(t,/output (\d+) at x = (-?\d+) and output (\d+) at x = (-?\d+)/);return String(y1-(y2-y1)/(x2-x1)*x1);}
 }
 if(slug==='interpret-linear-functions-context') {
  if(t.startsWith('A notebook order'))return String(n[0]*n[2]+n[1]);
  if(t.startsWith('A walk is modeled'))return String(n[1]);
  if(t.startsWith('A water tank holds'))return String(n[0]/n[1]);
  if(t.startsWith('A tank model'))return fixed['A tank model is V = DOMAIN'];
  if(t.startsWith('A rental charges'))return String((n[2]-n[0])/n[1]);
  if(t.startsWith('Plan A costs'))return String((n[2]-n[0])/(n[1]-n[3]));
  if(t.startsWith('A delivery costs'))return String(Math.floor((n[2]-n[0])/n[1]));
  if(t.startsWith('A tank drains steadily')) {const [y1,x1,y2,x2,x]=capture(t,/from (\d+) liters at minute (\d+) to (\d+) liters at minute (\d+).*minute (\d+) if/);return String(y1+(y2-y1)/(x2-x1)*(x-x1));}
 }
 if(slug==='volume-cylinders') {
  if(t.startsWith('A cylinder has radius') && t.includes('exact'))return `${n[0]**2*n[1]} pi`;
  if(t.startsWith('A cylinder is'))return `pi * ${n[1]}^2 * ${n[0]}`;
  if(t.startsWith('A cylinder has diameter'))return String(n[0]/2);
  if(t.startsWith('A cylinder has base area'))return String(n[0]*n[1]);
  if(t.startsWith('A can has diameter'))return `${(n[0]/2)**2*n[1]} pi`;
  if(t.startsWith('A cylinder has radius') && t.includes('Use pi')) {
   const cubic=n[2]*n[0]**2*n[1];return String(Number((t.includes('liters')?cubic/1000:cubic).toFixed(3)));
  }
  if(t.startsWith('A cylinder has volume') && t.includes('radius'))return t.includes('positive radius')?String(Math.sqrt(n[0]/n[1])):String(n[0]/n[1]**2);
  if(t.startsWith('A vertical cylindrical'))return `${n[0]**2*n[2]} pi`;
  if(t.startsWith('Cylinder A') && t.includes('twice'))return '4';
  if(t.startsWith('A hollow cylindrical'))return `${(n[0]**2-n[1]**2)*n[2]} pi`;
  if(t.startsWith('Cylinder A'))return String(n[0]**2*n[1]/n[2]**2);
 }
 if(slug==='unit-5-mixed-review') {
  if(t.startsWith('A straight function')) {if(p.length!==2)throw Error('Missing points');return String(slope(p[0],p[1]));}
  if(t.startsWith('A cylindrical container'))return `${n[0]**2*n[1]} pi`;
  if(t.startsWith('A linear table gives')) {if(p.length!==2)throw Error('Missing points');return String(p[0][1]-slope(p[0],p[1])*p[0][0]);}
  if(t.startsWith('A cylinder has diameter'))return String((n[0]/2)**2*n[1]);
  if(t.startsWith('A service charges'))return String(n[0]+n[1]*n[2]);
  if(t.startsWith('A rental plan'))return String((n[2]-n[0])/(n[1]-n[3]));
  if(t.startsWith('A cylindrical tank'))return String(2*Math.sqrt(n[0]/n[1]));
  if(t.startsWith('A container drains'))return `0 <= t <= ${n[0]/n[1]}.`;
  if(t.startsWith('A linear function contains')) {if(p.length!==2)throw Error('Missing points');const [x]=capture(t,/output at x = (\d+)/);return String(p[0][1]+slope(p[0],p[1])*(x-p[0][0]));}
 }
 for(const [prefix,answer] of Object.entries(fixed))if(t.startsWith(prefix))return answer;
 throw Error(`Unverified prompt: ${t}`);
}

function validate(slug:string,q:Item) {
 expect(q.correctAnswer,q.id).toBe(expected(slug,q.questionText));
 expect(new Set(q.options).size,q.id).toBe(4);
 expect(q.options.filter(o=>o===q.correctAnswer),q.id).toHaveLength(1);
 if(/^-?[\d.]+$/.test(q.correctAnswer))expect(q.options.every(o=>/^-?[\d.]+$/.test(o)),q.id).toBe(true);
 if(/^\d+ pi$/.test(q.correctAnswer))expect(q.options.every(o=>/^\d+ pi$/.test(o)),q.id).toBe(true);
}

describe('Unit 5 completion release',()=>{
 it('rejects repeated answer-position blocks across every new Unit 5 bank',()=>{
  for(const slug of ['linear-nonlinear-functions','construct-linear-functions',...slugs])for(const kind of ['core','review']) {
   const sequence=bank(slug,kind).map(q=>q.options.indexOf(q.correctAnswer));
   for(let size=2;size<=4;size++)for(let start=0;start+2*size<=sequence.length;start++) {
    expect(sequence.slice(start,start+size),`${slug}/${kind}: repeating block at ${start}`).not.toEqual(sequence.slice(start+size,start+2*size));
   }
  }
 });
 it('checks every answer in all eight banks, including units and inverse volume calculations',()=>{
  let count=0;
  for(const slug of slugs)for(const kind of ['core','review'])for(const q of bank(slug,kind)){validate(slug,q);count++;}
  expect(count).toBe(280);
 });
 it('rejects swapped answers, missing givens, and incompatible option types',()=>{
  const slug='volume-cylinders',q=bank(slug,'core')[0];
  expect(()=>validate(slug,{...q,correctAnswer:q.options.find(o=>o!==q.correctAnswer)!})).toThrow();
  expect(()=>validate(slug,{...q,questionText:'A cylinder has radius unknown and height unknown. Find its exact volume.'})).toThrow();
  expect(()=>validate(slug,{...q,options:[q.correctAnswer,'3 cm','4 cm','5 cm']})).toThrow();
 });
 it('ships complete packs with fresh review questions and locally available diagrams',async()=>{
  const repository=await createDefaultContentRepository();
  for(const slug of slugs) {
   const core=bank(slug,'core'),review=bank(slug,'review');
   expect(core).toHaveLength(50);expect(review).toHaveLength(20);
   expect(review.every(q=>!core.some(c=>c.questionText===q.questionText))).toBe(true);
   expect((await repository.getTestSetsForConcept(`concept-${slug}`)).length).toBe(2);
   const text=await repository.getTutorialContent(`concept-${slug}`);
   expect(text?.length).toBeGreaterThan(2500);
   const images=[...text!.matchAll(/!\[[^\]]+\]\((content\/[^)]+)\)/g)];
   expect(images.length).toBeGreaterThan(0);
   for(const image of images)expect(existsSync(`public/${image[1]}`)).toBe(true);
  }
 });
 it('covers function validity, linear models, context constraints, and volume in mixed review',()=>{
  const text=bank('unit-5-mixed-review','core').map(q=>q.questionText).join(' ');
  for(const phrase of ['mapping','open circle','unknown','time domain','diameter','Construct its rule'])expect(text).toContain(phrase);
 });
});
