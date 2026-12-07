import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { buildBank } from './generate_course3_unit5_graphs_comparisons.mjs';

const q = (questionText, answer, distractors, explanation) => ({questionText, correctAnswer:String(answer), distractors:distractors.map(String), explanation});
const num = (text, answer, explanation) => q(text, answer, [answer-1,answer+1,answer+3], explanation);
const rule = (m,b) => `y = ${m}x${b < 0 ? ' - ' + -b : ' + ' + b}`;
const equation = (text,m,b,explanation) => q(text,rule(m,b),[rule(-m,b),rule(m,b+2),rule(m+1,b)],explanation);

export const packs = [
  {slug:'linear-nonlinear-functions',title:'Linear and Nonlinear Functions',standard:'8.F.3',forms:[
    [
      n=>q(`For all real x, a function has rule y = ${n}x + 5. How should it be classified?`,'Linear; its rate of change is constant.',['Nonlinear; its starting value is not zero.','Not a function; outputs can repeat.','Nonlinear; x is a variable.'],`Increasing x by 1 always adds ${n} to y. A nonzero starting value does not prevent linearity.`),
      n=>q(`A function table lists (0, ${n}), (1, ${n+3}), (2, ${n+6}). Could these points lie on one straight line?`,'Yes; the output rises 3 for each input increase of 1.',['No; none of the outputs is zero.','Yes; any three points lie on one line.','No; all outputs must be equal.'],'The two adjacent rates are both 3. The listed points are consistent with a line; a finite table alone does not specify every unlisted value.'),
      n=>q(`For every real x, y = x^2 + ${n}. Why is this function nonlinear?`,'Equal input steps do not give equal output changes.',['It has one output for each input.','It contains a constant term.','Its outputs must always decrease.'],`At x = 0, 1, 2 the outputs are ${n}, ${n+1}, ${n+4}. The changes are 1 and 3, not equal.`),
      n=>q(`A graph is the entire horizontal line y = ${n}. Is it a linear function of x?`,'Yes; its constant rate is zero.',['No; a linear function must increase.','No; repeated outputs break the function rule.','Yes; its rate equals its height.'],`Every x has output ${n}. The change in output is zero over every nonzero input interval, so y = 0x + ${n}.`),
      n=>q(`A square has side length s centimeters and area A = s^2. Its side changes from ${n} to ${n+1} to ${n+2}. Is area a linear function of side length?`,'No; successive one-centimeter steps add different areas.',['Yes; the area always increases.','Yes; both quantities are measured with numbers.','No; area is not a function at all.'],`The area increases by ${2*n+1}, then ${2*n+3} square centimeters. Increasing does not mean constant rate.`)
    ],
    [
      n=>q(`A table gives (0, ${n}), (2, ${n+6}), (5, ${n+15}). The output changes are 6 and 9. Are these points consistent with a linear function?`,'Yes; dividing by input changes gives 3 in both intervals.',['No; unequal output changes always mean nonlinear.','Yes; the rate is 6 in both intervals.','No; inputs must increase by 1.'],'The input steps differ: 2 then 3. Compare 6/2 and 9/3, both 3, rather than comparing the raw rises.'),
      n=>q(`A table lists (0, ${n}), (2, ${n+4}), (5, ${n+8}). Why can no linear function fit all three rows?`,'The adjacent rates are 2 and 4/3, which differ.',['The outputs rise by 4 each time, so the rate is constant.','All outputs are positive, so it cannot be linear.','There are only three rows, so no conclusion is possible.'],'The equal output jumps occur over different input intervals. One unequal pair of rates rules out a single line through all rows.'),
      n=>q(`For all real x, y = ${n}(x + 2). A student calls it nonlinear because x is inside parentheses. Which correction is valid?`,`It expands to y = ${n}x + ${2*n}, so it is linear.`,['Parentheses always make a function nonlinear.','It expands to y = x^2, so it is nonlinear.','A function is linear only when its starting value is zero.'],`Distribute ${n} across both terms. The expression has constant rate ${n} and initial value ${2*n}.`),
      n=>q(`A tank starts with ${n+30} liters and loses 2 liters each minute until empty. Is its volume a linear function of time on that interval?`,'Yes; the constant rate is -2 liters per minute.',['No; decreasing functions cannot be linear.','No; liters and minutes are different units.','Yes; the rate is the initial volume.'],`V = ${n+30} - 2t on the stated interval. A negative constant rate is still constant; extending the rule past empty would not model the tank.`),
      n=>q(`A population starts at ${n} and doubles each day: ${n}, ${2*n}, ${4*n}, ${8*n}. Why is this not linear growth?`,'A constant multiplier produces different additive changes.',['Any predictable pattern is linear.','Doubling means a constant additive rate of 2.','The initial population is too small to be linear.'],`Daily increases are ${n}, ${2*n}, and ${4*n}. A constant ratio is not a constant rate of additive change.`)
    ],
    [
      n=>q(`An unknown function has measured values (0, ${n}), (1, ${n+2}), (2, ${n+4}). Its rule is not given. What can these measurements establish?`,'The measured points fit a line, but unmeasured values need not.',['The function must be linear for every real input.','Its rate must be 2 on every possible interval.','No nonlinear function can pass through these points.'],'A curve can pass through three collinear points and bend elsewhere. A finite sample is consistent with linearity, not proof of a global rule.'),
      n=>num(`The points (0, ${n}), (2, ${n+6}), and (5, k) must all lie on a single line. What value of k is required?`,n+15,`The first rate is 6/2 = 3. At x = 5 the line must have output ${n} + 3(5) = ${n+15}.`),
      n=>q(`A function is y = 2x + ${n} for x <= 3 and y = 4x + ${n-6} for x > 3. Both pieces meet at (3, ${n+6}). Is the whole function linear?`,'No; the rate changes from 2 to 4 at the join.',['Yes; meeting without a gap guarantees a straight line.','Yes; each piece alone is linear.','No; it has two outputs at x = 3.'],'The domain conditions assign only one output at the join. The function is continuous there, but its slope changes, so the full graph is not one line.'),
      n=>q(`A model claims y = 3x + ${n}. Measurements include (1, ${n+3}), (2, ${n+6}), (4, ${n+13}). Which evidence rejects that model?`,`At x = 4, the model predicts ${n+12}, not ${n+13}.`,['Two matching points guarantee that every other point matches.','The model must fail because its intercept is not zero.','The last input step is larger, which by itself rejects any line.'],`Substitute every input into the proposed rule. The third measurement differs by 1 from 3(4) + ${n}; the first two matches cannot erase that contradiction.`),
      n=>q(`For all real x, y = (x + ${n})^2 - x^2. Which classification is correct after simplifying?`,`Linear; it simplifies to y = ${2*n}x + ${n*n}.`,['Nonlinear; any squared symbol makes a function nonlinear.','Constant; the entire expression cancels to zero.','Not a function; squaring always gives two outputs.'],`Expand the square: x^2 + ${2*n}x + ${n*n}. Subtracting x^2 leaves a constant-rate rule. Classify the simplified function, not individual symbols.`)
    ]
  ]},
  {slug:'construct-linear-functions',title:'Construct Linear Functions',standard:'8.F.4',forms:[
    [
      n=>equation(`A linear function has rate ${n} and output 5 when x = 0. Which equation defines it?`,n,5,`Use y = mx + b with m = ${n} and b = 5. Check that input 0 gives 5.`),
      n=>equation(`A function is linear. Its table contains (0, ${n}), (1, ${n+3}), (2, ${n+6}). Which equation fits all rows?`,3,n,`The rise is 3 for each run of 1, and the output at zero is ${n}. Thus y = 3x + ${n}.`),
      n=>equation(`A rental costs $${n} before any hours are used, then $4 per hour. Let x be hours and y total dollars. Which rule models the cost?`,4,n,`The starting fee is ${n}, not the rate. Add 4x dollars for x hours: y = 4x + ${n}.`),
      n=>equation(`A straight graph crosses the y-axis at (0, ${n}) and falls 2 units for each unit to the right. Which equation describes it?`,-2,n,`Falling as x increases means slope -2. The y-intercept is ${n}, so y = -2x + ${n}.`),
      n=>q(`A machine outputs ${n} for every real input x. Which linear rule describes this machine?`,`y = ${n}`,[`y = ${n}x`,`y = x + ${n}`,`x = ${n}`],`Its slope is zero: y = 0x + ${n}. The output is fixed, while inputs are unrestricted.`)
    ],
    [
      n=>equation(`A linear function passes through (2, ${n+6}) and (5, ${n+15}). Which equation fits it?`,3,n,`The rate is (${n+15} - ${n+6})/(5 - 2) = 3. Then b = ${n+6} - 3(2) = ${n}.`),
      n=>equation(`The points (1, ${n+8}) and (4, ${n+2}) lie on a line. Which function has this graph?`,-2,n+10,`The output changes -6 over an input change of 3, giving m = -2. From ${n+8} = -2(1) + b, b = ${n+10}.`),
      n=>equation(`Construct the linear rule for the table (0, ${n}), (2, ${n+4}), (5, ${n+10}). Which equation works?`,2,n,`Compute both rates: 4/2 = 2 and 6/3 = 2. The row at zero gives b = ${n}.`),
      n=>equation(`A linear function has slope 0.5 and passes through (4, ${n+2}). Which equation fits?`,0.5,n,`Substitute the point: ${n+2} = 0.5(4) + b. Subtract 2 to find b = ${n}. Check by replacing x with 4.`),
      n=>equation(`A tank drains at a constant rate. At t = 3 minutes it holds ${n+12} liters; at t = 7 it holds ${n+4} liters. With x = minutes and y = liters, which rule models times 0 through 7?`,-2,n+18,`The rate is (${n+4} - ${n+12})/(7 - 3) = -2. Working back 3 minutes adds 6 liters, giving ${n+18} initially.`)
    ],
    [
      n=>q(`A table gives (0, ${n}), (2, ${n+4}), (3, ${n+7}). A student wants one linear rule for all rows. What should they conclude?`,'No linear rule fits all rows; the rates are 2 and 3.',['Use the first two rows and ignore the third.','Use y = 2x plus the first output; every row will fit.','Any increasing table has a linear rule.'],'The first interval rises 4 over 2; the second rises 3 over 1. Because these rates differ, the requested single linear model is impossible.'),
      n=>num(`A linear function passes through (-2, ${n-6}) and (4, ${n+12}). After constructing its rule, what output does it predict at x = 6?`,n+18,`Slope = 18/6 = 3. From the first point, b = ${n-6} - 3(-2) = ${n}. Then y = 3(6) + ${n} = ${n+18}.`),
      n=>equation(`A rectangle has fixed length ${n+3} cm and variable width x cm. Let y be its perimeter in cm. Which linear function models y for x > 0?`,2,2*n+6,`Perimeter counts two lengths and two widths: y = 2x + 2(${n+3}) = 2x + ${2*n+6}. Area would be a different quantity.`),
      n=>q(`A linear function has rate ${n} and contains (2, ${2*n+5}). Sam writes y = ${n}(x + 5). Which correction is justified?`,`Use y = ${n}x + 5; Sam multiplied the initial value by ${n}.`,[`Keep Sam's rule; parentheses never change an equation.`,`Use y = 5x + ${n}; exchange the rate and initial value.`,`Use y = ${n}x; the point's output is irrelevant.`],`Compute b = ${2*n+5} - ${n}(2) = 5. Sam's rule has intercept ${5*n}, so it does not fit the given point.`),
      n=>num(`A taxi charges a fixed fee per ride plus a constant amount per mile. A 2-mile ride costs $${n+6}; a 5-mile ride costs $${n+15}. What is the total cost of TWO separate 7-mile rides, each with its own fixed fee?`,2*n+42,`The per-mile rate is 9/3 = 3 and the fee is ${n+6} - 3(2) = ${n}. Each 7-mile ride costs 3(7) + ${n} = ${n+21}; two separate rides cost ${2*n+42}, with the fee paid twice.`)
    ]
  ]}
];

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const pack of packs) for (const review of [false,true]) {
    const bank=buildBank(pack,review);
    bank.description=pack.slug==='linear-nonlinear-functions'
      ? 'Distinguish constant rates from changing rates using equations, tables, and situations.'
      : 'Build and check linear rules using rates, points, tables, and real situations.';
    bank.questions.forEach(question=>{ question.skillTags=['functions','linear-models','reasoning']; });
    fs.writeFileSync(`public/content/math/course3/test-sets/${bank.testId}.json`,JSON.stringify(bank,null,2)+'\n');
    console.log(bank.testId,bank.questions.length);
  }
}
