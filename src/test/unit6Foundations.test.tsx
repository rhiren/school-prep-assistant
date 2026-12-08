import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { QuestionRenderer } from "../components/QuestionRenderer";
import { createDefaultContentRepository, hasValidQuestionImage } from "../services/contentRepository";
import { compareQuestionAnswer } from "../utils/answerNormalization";

type Item = { id:string; questionText:string; correctAnswer:string; options:string[]; difficulty:string; image?:{src:string;alt:string} };
const slugs=['read-construct-scatter-plots','patterns-of-association','clusters-outliers'];
const root='public/content/math/course3';
const bank=(slug:string,kind:string):Item[]=>JSON.parse(readFileSync(`${root}/test-sets/course3-${slug}-${kind}.json`,'utf8')).questions;
const pairs=(text:string)=>[...text.matchAll(/\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)/g)].map(m=>[+m[1],+m[2]]);
const pair=(p:number[])=>`(${p[0]}, ${p[1]})`;
function match(text:string,pattern:RegExp){const m=text.match(pattern);if(!m)throw Error('Missing required givens');return m.slice(1).map(Number);}
const differences=(p:number[][])=>p.slice(1).map((v,i)=>v[1]-p[i][1]);

// Compute from published wording and coordinates, without importing the generator.
function expected(slug:string,t:string):string {
 const p=pairs(t);
 if(slug==='read-construct-scatter-plots') {
  if(t.startsWith('A student practiced')) {const [x,y]=match(t,/for (\d+) hours and scored (\d+) points/);return pair([x,y]);}
  if(t.startsWith('The plot has')) {expect(p.length).toBe(3);const [x]=match(t,/at x = (\d+)/);return String(p.find(v=>v[0]===x)![1]);}
  if(t.startsWith('A class measures'))return 'One student with both measurements.';
  if(t.startsWith('A study records')) {expect(p.length).toBeGreaterThan(0);return String(p.length);}
  if(t.startsWith('Two runners')) {expect(p).toHaveLength(2);expect(p[0][0]).toBe(p[1][0]);expect(p[0][1]).not.toBe(p[1][1]);return 'Yes; different runners can share a training time.';}
  if(t.startsWith('Both axes')) {const [sx,sy,x,y]=match(t,/represent (\d+) units; vertical intervals represent (\d+) units.*is (\d+) intervals right and (\d+) intervals up/);return pair([sx*x,sy*y]);}
  if(t.startsWith('Three paired')) {expect(p).toHaveLength(6);expect(p.slice(0,3)).not.toEqual(p.slice(3));return 'Sorting only one variable changed which measurements belong together.';}
  if(t.startsWith('The axes are distance')) {const [x,y]=match(t,/covers (\d+) kilometers in (\d+) minutes/);return pair([x,y]);}
  if(t.startsWith('The complete data')) {expect(p[0]).toEqual(p[1]);return String(p.length);}
  if(t.startsWith('The greatest recorded')) {const [x,y]=match(t,/x is (\d+) and the greatest y is (\d+)/);return `x: ${x+1}; y: ${y+1}.`;}
  if(t.startsWith('An observation is')) {expect(p).toHaveLength(1);return pair([p[0][0]/60,p[0][1]]);}
  if(t.startsWith('A table contains'))return `Plot ${match(t,/contains (\d+) complete/)[0]} complete pairs and report one incomplete record.`;
  if(t.startsWith('A temperature-and-sales')) {expect(p).toHaveLength(1);return pair([p[0][1],p[0][0]]);}
  if(t.startsWith('A scatter plot records shoe'))return 'A connecting path would imply an order or in-between values not provided by these paired observations.';
  if(t.startsWith('Original records')) {expect(p).toHaveLength(6);expect(p[1][1]).toBe(p[5][1]);expect(p[2][1]).toBe(p[4][1]);return 'Exchange the heights at x = 2 and x = 3.';}
 }
 if(slug==='patterns-of-association') {
  if(t.startsWith('The paired data')) {expect(p).toHaveLength(4);expect(differences(p).every(v=>v>0)).toBe(true);return 'Positive: larger x goes with larger y.';}
  if(t.startsWith('A car')) {expect(p).toHaveLength(4);expect(differences(p).every(v=>v<0)).toBe(true);return 'It decreases; the association is negative.';}
  if(t.startsWith('At each x-value'))return 'There is no overall upward or downward tendency.';
  if(t.startsWith('Successive points')) {expect(p).toHaveLength(4);expect(differences(p)).toEqual([1,3,5]);return 'Increasing and nonlinear; the rate changes.';}
  if(t.startsWith('As daily temperatures'))return 'A positive association.';
  if(t.startsWith('Points ')) {expect(p).toHaveLength(5);expect(p[4][1]).toBeGreaterThan(p[0][1]);expect(differences(p).filter(v=>v<0)).toHaveLength(1);return 'Generally positive, despite one local decrease.';}
  if(t.startsWith('Data A and B')) {const [a,b]=match(t,/A has vertical deviations 0, (\d+), -\d+; B has deviations 0, (\d+), -\d+/);expect(a).toBeLessThan(b);return 'A; its nonzero deviations are smaller.';}
  if(t.startsWith('Two graphs show'))return 'The association in the recorded data.';
  if(t.startsWith('In a survey'))return 'Shoe size and reading score are associated; age may help explain both.';
  if(t.startsWith('Pairs ')) {expect(p).toHaveLength(5);expect(p[0][0]).toBe(p[1][0]);expect(p[0][1]).not.toBe(p[1][1]);return 'They can show positive association without defining y as a function of x.';}
  if(t.startsWith('Group A')) {expect(p).toHaveLength(6);expect(differences(p.slice(0,3)).every(v=>v<0)).toBe(true);expect(differences(p.slice(3)).every(v=>v<0)).toBe(true);return 'Both groups have a downward tendency.';}
  if(t.startsWith('A U-shaped')) {expect(p).toHaveLength(5);expect(differences(p)).toEqual([-3,-1,1,3]);return 'There is a nonlinear association: y falls and then rises.';}
  if(t.startsWith('A study of'))return 'Randomly assign comparable students to tutoring or a comparison group and compare improvements.';
  if(t.startsWith('Data A lie exactly')) {expect(t).toContain('exactly on y = 4x');return 'Both have a perfect positive linear pattern; B is steeper, not more perfect.';}
  if(t.startsWith('A plot of'))return 'It stays the same because dividing by a positive constant preserves left-to-right order.';
 }
 if(slug==='clusters-outliers') {
  if((t.startsWith('Points ')&&t.includes('rectangle'))||t.startsWith('Data are')) {
   const [xmin,xmax,ymin,ymax]=match(t,/(\d+) <= x <= (\d+)[, ]+(?:and )?(\d+) <= y <= (\d+)/);
   expect(p.length).toBeGreaterThan(0);return String(p.filter(([x,y])=>x>=xmin&&x<=xmax&&y>=ymin&&y<=ymax).length);
  }
  if(t.startsWith('Most points')) {expect(p).toHaveLength(3);const [b]=match(t,/y = 2x \+ (\d+)/);expect(p.every(([x,y])=>y===2*x+b)).toBe(true);return pair([2,b+14]);}
  if(t.startsWith('Points ('))return 'A cluster of similar paired measurements.';
  if(t.startsWith('The points are')) {const [b]=match(t,/y = x \+ (\d+)/);expect(p.every(([x,y])=>y===x+b)).toBe(true);return 'It is separated in x but still follows the straight-line trend.';}
  if(t.startsWith('One measurement'))return 'Check the record and measurement conditions before deciding how to handle it.';
  if(t.startsWith('Observations are')) {expect(p).toHaveLength(4);expect(differences(p.slice(0,3))).toEqual([2,2]);return 'A positive straight-line pattern.';}
  if(t.startsWith('A source sheet'))return `Correct that record to ${match(t,/mass (\d+) grams/)[0]} grams and document the correction.`;
  if(t.startsWith('Compare ')) {expect(p).toHaveLength(4);const [b]=match(t,/y = 2x \+ (\d+)/);return pair(p.reduce((a,v)=>Math.abs(v[1]-2*v[0]-b)>Math.abs(a[1]-2*a[0]-b)?v:a));}
  if(t.startsWith('A plot of'))return 'There may be subgroups, but age as the explanation needs additional evidence.';
  if(t.startsWith('For four observations')) {const a=match(t,/y-values are (\d+), (\d+), (\d+), and (\d+)/);return String(a.reduce((s,v)=>s+v,0)/4-a.slice(0,3).reduce((s,v)=>s+v,0)/3);}
  if(t.startsWith('The main cluster')) {expect(p).toHaveLength(2);const [b]=match(t,/y = 2x \+ (\d+)/);expect(p[0][1]-2*p[0][0]-b).toBe(0);expect(p[1][1]-2*p[1][0]-b).toBe(10);return 'Q; P fits the line while Q is 10 units above it.';}
  if(t.startsWith('Two observations'))return `Both are ${match(t,/deviations \+(\d+) and/)[0]} units from the line; cancellation does not mean a close fit.`;
  if(t.startsWith('An unusual result'))return 'Keep the verified result, note the equipment difference, and describe how conclusions change with and without it.';
  if(t.startsWith('A cloud of'))return 'The same observations still form the groups; a unit change alone creates no new subgroup.';
 }
 throw Error(`Unverified prompt: ${t}`);
}

function validate(slug:string,q:Item) {
 const answer=expected(slug,q.questionText);
 expect(q.correctAnswer,q.id).toBe(answer);
 expect(new Set(q.options).size,q.id).toBe(4);
 expect(q.options.filter(v=>v===answer),q.id).toHaveLength(1);
 if(/^\([\d.]+, [\d.]+\)$/.test(answer))expect(q.options.every(v=>/^\([\d.]+, [\d.]+\)$/.test(v)),q.id).toBe(true);
 if(/^\d+$/.test(answer))expect(q.options.every(v=>/^\d+$/.test(v)),q.id).toBe(true);
}

function checkImage(q:Item) {
 if(!q.image)return;
 expect(q.image.src).toMatch(/^content\/math\/course3\/images\/unit6\/[\w-]+\.svg$/);
 const doc=new DOMParser().parseFromString(readFileSync(`public/${q.image.src}`,'utf8'),'image/svg+xml');
 expect(doc.querySelector('parsererror')).toBeNull();
 const xticks=[...doc.querySelectorAll('text[data-axis="x"]')],yticks=[...doc.querySelectorAll('text[data-axis="y"]')];
 const value=(e:Element)=>Number(e.textContent);
 const xUnit=(Number(xticks[1].getAttribute('x'))-Number(xticks[0].getAttribute('x')))/(value(xticks[1])-value(xticks[0]));
 const yUnit=(Number(yticks[0].getAttribute('y'))-Number(yticks[1].getAttribute('y')))/(value(yticks[1])-value(yticks[0]));
 const actual=[...doc.querySelectorAll('circle')].map(c=>[
  (Number(c.getAttribute('cx'))-Number(xticks[0].getAttribute('x')))/xUnit,
  (Number(yticks[0].getAttribute('y'))-5-Number(c.getAttribute('cy')))/yUnit,
 ]);
 const accessible=pairs(q.image.alt);
 expect(actual.length,q.id).toBe(accessible.length);
 actual.forEach((point,i)=>point.forEach((v,j)=>expect(v,q.id).toBeCloseTo(accessible[i][j],8)));
 const prompt=pairs(q.questionText);
 if(q.questionText.startsWith('Original records'))expect(accessible).toEqual(prompt.slice(3));
 else if(q.questionText.startsWith('A student practiced'))expect(accessible).toEqual(pairs(q.correctAnswer));
 else if(q.questionText.startsWith('Both axes')) {
  expect(value(xticks[1])-value(xticks[0])).toBe(2);expect(value(yticks[1])-value(yticks[0])).toBe(5);
  expect(accessible).toEqual(pairs(q.correctAnswer));
 } else if(q.questionText.startsWith('Most points'))expect(accessible).toEqual([...prompt,...pairs(q.correctAnswer)]);
 else if(q.questionText.startsWith('The main cluster'))expect(accessible.slice(-2)).toEqual(prompt);
 else if(prompt.length)expect(accessible).toEqual(prompt);
}

describe('Unit 6 foundations release',()=>{
 it('rejects unsafe or undescribed diagrams without requiring images on older questions',()=>{
  expect(hasValidQuestionImage(undefined)).toBe(true);
  expect(hasValidQuestionImage({src:'content/math/course3/images/unit6/scatter-reading.svg',alt:'Paired observations'})).toBe(true);
  for(const image of [null,{src:'https://example.com/chart.svg',alt:'Data'},{src:'content/../chart.svg',alt:'Data'},{src:'content/chart.svg',alt:' '}])expect(hasValidQuestionImage(image)).toBe(false);
 });
 it('independently checks every published answer and every plotted coordinate',()=>{
  let total=0,diagrams=0;
  for(const slug of slugs)for(const kind of ['core','review'])for(const q of bank(slug,kind)) {validate(slug,q);checkImage(q);total++;if(q.image)diagrams++;}
  expect(total).toBe(210);expect(diagrams).toBeGreaterThan(80);
 });
 it('rejects swapped keys, missing givens, mismatched formats, and misleading image descriptions',()=>{
  const slug=slugs[0],q=bank(slug,'core')[0];
  expect(()=>validate(slug,{...q,correctAnswer:q.options.find(v=>v!==q.correctAnswer)!})).toThrow();
  expect(()=>validate(slug,{...q,questionText:'A student practiced but no measurements are given.'})).toThrow();
  expect(()=>validate(slug,{...q,options:[q.correctAnswer,'2','3','4']})).toThrow();
  expect(()=>checkImage({...q,image:{...q.image!,alt:'Scatter plot of (100, 200).'}})).toThrow();
 });
 it('keeps core/review fresh, difficulty ordered, and answer positions free of repeated blocks',()=>{
  for(const slug of slugs) {
   const core=bank(slug,'core'),review=bank(slug,'review');
   expect(core).toHaveLength(50);expect(review).toHaveLength(20);
   expect(review.every(q=>!core.some(c=>c.questionText===q.questionText))).toBe(true);
   for(const questions of [core,review]) {
    const seq=questions.map(q=>q.options.indexOf(q.correctAnswer));
    const ranks=questions.map(q=>['scaffold','standard','challenge'].indexOf(q.difficulty));
    expect(ranks).toEqual([...ranks].sort());
    for(let k=2;k<=4;k++)for(let i=0;i+2*k<=seq.length;i++)expect(seq.slice(i,i+k)).not.toEqual(seq.slice(i+k,i+2*k));
    const counts=[0,1,2,3].map(v=>seq.filter(x=>x===v).length);expect(Math.max(...counts)-Math.min(...counts)).toBeLessThanOrEqual(1);
   }
  }
 });
 it('loads complete packs, preserves exact choice scoring, and renders accessible diagrams',async()=>{
  const repository=await createDefaultContentRepository();
  for(const slug of slugs) {
   expect((await repository.getTestSetsForConcept(`concept-${slug}`)).length).toBe(2);
   expect((await repository.getTutorialContent(`concept-${slug}`))!.length).toBeGreaterThan(3000);
   const questions=await repository.getQuestionsForTestSet(`course3-${slug}-core`);
   for(const q of questions) {
    expect(q.image).toEqual(bank(slug,'core').find(raw=>raw.id===q.id)!.image);
    for(const c of q.choices!)expect(compareQuestionAnswer(q,c.value).isCorrect).toBe(c.value===q.correctAnswer);
   }
   const q=questions.find(q=>q.image)!;
   render(<QuestionRenderer question={q} onAnswerChange={()=>{}} />);
   expect(screen.getByRole('img',{name:q.image!.alt})).toHaveAttribute('src',expect.stringContaining(q.image!.src));
   expect(screen.getAllByRole('radio')).toHaveLength(4);cleanup();
  }
 });
});
