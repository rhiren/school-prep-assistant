import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Item = { id:string; questionText:string; correctAnswer:string; options:string[]; difficulty:string };
const root="public/content/math/course3";
const bank=(slug:string,kind:string):Item[]=>JSON.parse(readFileSync(`${root}/test-sets/course3-${slug}-${kind}.json`,"utf8")).questions;
const pairs=(text:string)=>[...text.matchAll(/\((-?\d+), (-?\d+)\)/g)].map(m=>[+m[1],+m[2]]);
const slope=(a:number[],b:number[])=>(b[1]-a[1])/(b[0]-a[0]);
function match(text:string,re:RegExp) {
  const found=text.match(re);
  if(!found) throw Error(`Missing givens: ${text}`);
  return found.slice(1).map(Number);
}
const rule=(m:number,b:number)=>`y = ${m}x${b<0?' - '+-b:' + '+b}`;

function constructAnswer(t:string):string {
  const p=pairs(t);
  if(t.startsWith("A linear function has rate")) {
    const [m,b]=match(t,/rate (\d+) and output (\d+) when/);
    return rule(m,b);
  }
  if(t.startsWith("A function is linear.") || t.startsWith("Construct the linear rule") || t.startsWith("The points") || t.startsWith("A linear function passes")) {
    if(p.length<2) throw Error("Missing points");
    const m=slope(p[0],p[1]),b=p[0][1]-m*p[0][0];
    expect(p.every(([x,y])=>m*x+b===y)).toBe(true);
    if(t.includes("predict at x")) return String(m*match(t,/predict at x = (\d+)/)[0]+b);
    return rule(m,b);
  }
  if(t.startsWith("A rental costs")) {
    const [b,m]=match(t,/costs \$(\d+).*then \$(\d+) per hour/);return rule(m,b);
  }
  if(t.startsWith("A straight graph")) {
    if(p.length!==1)throw Error("Missing intercept");return rule(-match(t,/falls (\d+) units/)[0],p[0][1]);
  }
  if(t.startsWith("A machine outputs")) return `y = ${match(t,/outputs (\d+) for every/)[0]}`;
  if(t.startsWith("A linear function has slope")) {
    if(p.length!==1)throw Error("Missing point");const m=match(t,/slope ([\d.]+)/)[0];return rule(m,p[0][1]-m*p[0][0]);
  }
  if(t.startsWith("A tank drains")) {
    const [x1,y1,x2,y2]=match(t,/t = (\d+) minutes it holds (\d+) liters; at t = (\d+) it holds (\d+)/);
    const m=(y2-y1)/(x2-x1);return rule(m,y1-m*x1);
  }
  if(t.startsWith("A table gives")) {
    if(p.length!==3)throw Error("Missing rows");
    const m=slope(p[0],p[1]),n=slope(p[1],p[2]);expect(m).not.toBe(n);
    return `No linear rule fits all rows; the rates are ${m} and ${n}.`;
  }
  if(t.startsWith("A rectangle")) return rule(2,2*match(t,/fixed length (\d+) cm/)[0]);
  if(t.startsWith("A linear function has rate") || t.startsWith("A linear function has")) throw Error("Unverified function form");
  if(t.startsWith("A taxi")) {
    const [x1,y1,x2,y2,x]=match(t,/A (\d+)-mile ride costs \$(\d+); a (\d+)-mile ride costs \$(\d+).*separate (\d+)-mile/);
    const m=(y2-y1)/(x2-x1),b=y1-m*x1;return String(2*(m*x+b));
  }
  throw Error(`Unverified prompt: ${t}`);
}

function nonlinearAnswer(t:string):string {
  const p=pairs(t);
  if(t.startsWith("For all real x, a function")) {
    match(t,/y = (\d+)x \+ (\d+)/);return 'Linear; its rate of change is constant.';
  }
  if(t.startsWith("A function table")) {
    expect(p).toHaveLength(3);const m=slope(p[0],p[1]);expect(m).toBe(slope(p[1],p[2]));
    return `Yes; the output rises ${m} for each input increase of 1.`;
  }
  if(t.startsWith("For every real")) {
    const [b]=match(t,/x\^2 \+ (\d+)/);expect((4+b)-(1+b)).not.toBe((1+b)-b);
    return 'Equal input steps do not give equal output changes.';
  }
  if(t.startsWith("A graph is the entire horizontal")) {match(t,/y = (\d+)/);return 'Yes; its constant rate is zero.';}
  if(t.startsWith("A square")) {
    const [a,b,c]=match(t,/from (\d+) to (\d+) to (\d+)/);expect(b*b-a*a).not.toBe(c*c-b*b);
    return 'No; successive one-centimeter steps add different areas.';
  }
  if(t.startsWith("A table gives")) {
    expect(p).toHaveLength(3);const m=slope(p[0],p[1]);expect(m).toBe(slope(p[1],p[2]));
    return `Yes; dividing by input changes gives ${m} in both intervals.`;
  }
  if(t.startsWith("A table lists")) {
    expect(p).toHaveLength(3);expect(slope(p[0],p[1])).toBe(2);expect(slope(p[1],p[2])).toBe(4/3);
    return 'The adjacent rates are 2 and 4/3, which differ.';
  }
  if(t.startsWith("For all real x, y =") && t.includes('parentheses')) {
    const [m,b]=match(t,/y = (\d+)\(x \+ (\d+)\)/);return `It expands to ${rule(m,m*b)}, so it is linear.`;
  }
  if(t.startsWith("A tank starts")) {
    const [volume,loss]=match(t,/starts with (\d+) liters and loses (\d+)/);expect(volume).toBeGreaterThan(loss);
    return `Yes; the constant rate is -${loss} liters per minute.`;
  }
  if(t.startsWith("A population")) {
    const [a,b,c,d]=match(t,/each day: (\d+), (\d+), (\d+), (\d+)/);expect(b/a).toBe(c/b);expect(c/b).toBe(d/c);expect(b-a).not.toBe(c-b);
    return 'A constant multiplier produces different additive changes.';
  }
  if(t.startsWith("An unknown function")) {
    expect(p).toHaveLength(3);expect(slope(p[0],p[1])).toBe(slope(p[1],p[2]));
    return 'The measured points fit a line, but unmeasured values need not.';
  }
  if(t.startsWith("The points")) {
    expect(p).toHaveLength(2);const [x]=match(t,/and \((\d+), k\)/);
    return String(p[0][1]+slope(p[0],p[1])*(x-p[0][0]));
  }
  if(t.startsWith("A function is y")) {
    const [m1,b1,m2,b2]=match(t,/y = (\d+)x \+ (\d+).*and y = (\d+)x \+ (-?\d+)/);
    expect(m1).not.toBe(m2);expect(m1*3+b1).toBe(m2*3+b2);
    return `No; the rate changes from ${m1} to ${m2} at the join.`;
  }
  if(t.startsWith("A model claims")) {
    const [m,b]=match(t,/y = (\d+)x \+ (\d+)/);expect(p).toHaveLength(3);const [x,y]=p[2];expect(m*x+b).not.toBe(y);
    return `At x = ${x}, the model predicts ${m*x+b}, not ${y}.`;
  }
  if(t.startsWith("For all real x, y = (x")) {
    const [a]=match(t,/\(x \+ (\d+)\)\^2/);return `Linear; it simplifies to ${rule(2*a,a*a)}.`;
  }
  throw Error(`Unverified prompt: ${t}`);
}

function expected(slug:string,t:string) {
  if(slug==='linear-nonlinear-functions')return nonlinearAnswer(t);
  if(t.includes('Sam writes')) {
    const [m]=match(t,/rate (\d+)/),p=pairs(t);
    if(p.length!==1)throw Error('Missing point');const b=p[0][1]-m*p[0][0];
    return `Use ${rule(m,b)}; Sam multiplied the initial value by ${m}.`;
  }
  return constructAnswer(t);
}
function validate(slug:string,q:Item) {
  expect(q.correctAnswer,q.id).toBe(expected(slug,q.questionText));
  expect(q.options.filter(o=>o===q.correctAnswer),q.id).toHaveLength(1);
  if(q.correctAnswer.startsWith('y =') && !q.questionText.startsWith('A machine')) {
    for(const option of q.options) expect(option,q.id).toMatch(/^y = -?[\d.]+x [+-] \d+$/);
  }
}

describe('Unit 5 linear model release',()=>{
  it('independently verifies all 140 answers from visible givens',()=>{
    let checked=0;
    for(const slug of ['linear-nonlinear-functions','construct-linear-functions'])for(const kind of ['core','review']) {
      for(const q of bank(slug,kind)){validate(slug,q);checked++;}
    }
    expect(checked).toBe(140);
  });
  it('rejects missing givens, swapped keys, and mismatched answer formats',()=>{
    const slug='construct-linear-functions',q=bank(slug,'core')[10];
    expect(()=>validate(slug,{...q,questionText:'A linear function passes through two points. Which equation fits?'})).toThrow();
    expect(()=>validate(slug,{...q,correctAnswer:q.options.find(o=>o!==q.correctAnswer)!})).toThrow();
    expect(()=>validate(slug,{...q,options:[q.correctAnswer,'(2, 8)','(5, 17)','3']})).toThrow();
  });
  it('keeps review prompts fresh and raises the reasoning demand in the challenge stage',()=>{
    for(const slug of ['linear-nonlinear-functions','construct-linear-functions']) {
      const core=bank(slug,'core'),review=bank(slug,'review');
      expect(core).toHaveLength(50);expect(review).toHaveLength(20);
      expect(review.every(q=>!core.some(c=>c.questionText===q.questionText))).toBe(true);
      expect(core.slice(35).every(q=>q.difficulty==='challenge')).toBe(true);
    }
    expect(bank('linear-nonlinear-functions','core').slice(35).map(q=>q.questionText).join(' ')).toMatch(/unmeasured|meet|simplifying/);
    expect(bank('construct-linear-functions','core')[49].questionText).toContain('TWO separate 7-mile rides');
  });
});
