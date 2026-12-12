import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { buildBank } from './generate_course3_unit5_graphs_comparisons.mjs';
import { renderPlot } from './generate_course3_unit6_foundations.mjs';

const list=ps=>ps.map(([x,y])=>`(${x}, ${y})`).join(', ');
const eq=(m,b)=>`y = ${m}x + ${b}`;
const q=(questionText,answer,distractors,explanation,points,line)=>({questionText,correctAnswer:String(answer),distractors:distractors.map(String),explanation,...(points?{plot:{points,xLabel:'x',yLabel:'y',line}}:{})});
const num=(text,a,why,points,line)=>q(text,a,[a+1,a-1,a+3].map(v=>Number(v.toFixed(4))),why,points,line);
const rule=(text,m,b,why,points)=>q(text,eq(m,b),[eq(m,b+2),eq(m+1,b),eq(-m,b)],why,points);

export const packs=[
 {slug:'informal-lines-best-fit',title:'Informal Lines of Best Fit',standard:'8.SP.2',forms:[
  [
   n=>num(`A fitted line has equation y = 2x + ${n}. What height does the line predict at x = 3?`,n+6,`Substitute 3 into the line: 2(3) + ${n} = ${n+6}. This is a model prediction, not necessarily an observed point.`,[[1,n+3],[2,n+3],[3,n+7],[4,n+8]],{m:2,b:n}),
   n=>q(`A cloud contains ${list([[1,n],[2,n+3],[3,n+5],[4,n+6]])}. What slope direction is reasonable for an informal line through this cloud?`,'Positive, because the overall heights increase from left to right.',['Negative, because the observations have positive heights.','Zero, because the inputs increase evenly.','Vertical, because the outputs are not exactly equally spaced.'],'The whole cloud rises as x increases. A fitted line should reflect this overall direction without needing to pass through every observation.',[[1,n],[2,n+3],[3,n+5],[4,n+6]]),
   n=>num(`Two chosen points on a fitted line are (0, ${n}) and (4, ${n+8}). What is the slope of that line?`,2,'Use the chosen line points: rise/run = 8/4 = 2. Points chosen on the line need not be recorded observations.'),
   n=>q(`Compared with y = x + ${n}, every observation in a cloud is about 4 units higher. Which parallel adjustment would bring the line nearer the cloud?`,`Move the line up about 4 units.`,['Move the line down about 4 units.','Keep the height but reverse the slope.','Force the line through the origin.'],'A parallel upward move raises each prediction by about 4 while preserving the trend direction.'),
   n=>q(`A scatter plot of ${n+12} measurements is roughly linear but the dots do not lie exactly on one line. What is the purpose of an informal fitted line?`,'Summarize the overall trend and support approximate predictions.',['Connect every dot in collection order to make a path.','Prove that every measurement is determined exactly by x.','Remove every observation that misses the line.'],'The line is a summary of the cloud, not a claim that all real measurements follow an exact function.')
  ],
  [
   n=>rule(`A candidate line passes through the chosen points (2, ${n+5}) and (6, ${n+13}). Which equation describes that line?`,2,n+1,`The slope is 8/4 = 2. Then b = ${n+5} - 2(2) = ${n+1}. Check the other chosen point too.`),
   n=>rule(`The data are ${list([[1,n+3],[2,n+3],[3,n+7],[4,n+7]])}. Which candidate has total absolute vertical error 4 across these points?`,2,n,`For y = 2x + ${n}, the signed errors are 1, -1, 1, -1, so the four distances sum to 4. Compare all the data, not one attractive point.`,[[1,n+3],[2,n+3],[3,n+7],[4,n+7]]),
   n=>q(`A proposed line for ${n+10} observations has some dots above and some below it. Does this alone establish that it is a good fit?`,'No; also check the distances and whether the line follows the overall pattern.',['Yes; one dot on each side guarantees the best possible line.','No; every dot must instead be on the line.','Yes; distances from the line cannot affect its usefulness.'],'Balancing sides is a useful visual check but not sufficient. Points could be far away or have a curved pattern around a poor line.'),
   n=>q(`Measurements start near output ${n+7} when x is near zero. A learner insists that every fitted line must pass through (0, 0). What is the correction?`,'A fitted line need not pass through the origin unless the situation or data justify that constraint.',['The learner is right because all axes start at zero.','A fitted line must always be horizontal instead.','A nonzero intercept prevents any line from fitting data.'],'A starting value can be nonzero. Choose a line using the context and cloud, not a blanket rule about the origin.'),
   n=>rule(`Four observations are ${list([[1,n+1],[2,n+2],[3,n+3],[4,n+4]])}; a fifth is (5, ${n+20}). Which candidate fits the first four exactly?`,1,n,`Each of the first four has y - x = ${n}. The unusual fifth point should be investigated, not used to force a line that misses the main group.`,[[1,n+1],[2,n+2],[3,n+3],[4,n+4],[5,n+20]])
  ],
  [
   n=>q(`Observations are ${list([[1,n+3],[2,n+4],[3,n+7]])}. Compare A: y = 2x + ${n} with B: y = 2x + ${n+2}. Using the smaller sum of absolute vertical errors, which is closer?`,'A; its total is 2, while B has total 4.',['B; its total is 2, while A has total 4.','They tie because both lines have slope 2.','Neither can be checked without forcing an observation to be the intercept.'],'A predicts heights one below, exactly equal, and one below the observations. B is one above, two above, and one above. Add the magnitudes: 2 versus 4.',[[1,n+3],[2,n+4],[3,n+7]],{m:2,b:n}),
   n=>q(`An unusually high verified observation is added to ${n+15} tightly grouped observations. What is a responsible way to assess its effect on a fitted line?`,'Compare fits with and without that observation and report why it is unusual.',['Delete it silently because it makes a line less tidy.','Replace the observation by a predicted value before fitting.','Assume one high point proves all other measurements are wrong.'],'A verified exception may affect the summary. Comparing and reporting sensitivity is more informative than hiding or altering the record.'),
   n=>q(`A cloud follows ${list([[0,n],[1,n+1],[2,n+4],[3,n+9]])}. Why might one straight line be a poor overall model?`,'Equal input steps have increasingly large output changes, suggesting curvature.',['The points have positive y-values, which rules out lines.','Any set with four points automatically has no useful model.','The first point is on the y-axis, so every prediction must be zero.'],'The successive rises are 1, 3, and 5. One straight line cannot capture that changing rate across the whole pattern.',[[0,n],[1,n+1],[2,n+4],[3,n+9]]),
   n=>num(`A fitted line is required to pass through (2, ${n+8}). Its slope is changed from 2 to 3 while retaining that point. What must the new intercept be?`,n+2,`Use y = 3x + b at the retained point: b = ${n+8} - 3(2) = ${n+2}. Changing slope while anchoring a point also changes the intercept.`),
   n=>q(`A fitted line through ${n+18} noisy measurements predicts y = 20 at an unmeasured input. Which statement is justified?`,'20 is a model estimate; an actual new observation may differ.',['The next observation must equal 20 exactly.','No estimate is allowed unless every old point lies on the line.','The line proves changing x causes exactly that output.'],'A model supports estimates under its assumptions. Variation around the line remains, and fitting does not establish causation.')
  ]
 ]},
 {slug:'evaluate-linear-model-fit',title:'Evaluate the Fit of a Linear Model',standard:'8.SP.2',forms:[
  [
   n=>num(`For the model y = 2x + ${n}, what is the predicted y at x = 2?`,n+4,`Calculate 2(2) + ${n} = ${n+4} before comparing with any observed height.`,[[1,n+2],[2,n+5],[3,n+6]],{m:2,b:n}),
   n=>num(`An observation is (2, ${n+7}) and the model is y = 2x + ${n}. What is observed y minus predicted y?`,3,`The model predicts ${n+4}. Observed minus predicted is ${n+7} - ${n+4} = 3.`,[[1,n+2],[2,n+7],[3,n+6]],{m:2,b:n}),
   n=>num(`An observation is (2, ${n+1}) and the model is y = 2x + ${n}. What is the absolute vertical distance to the line?`,3,`The line predicts ${n+4}. The observation is 3 below it, so its distance is positive 3.`,[[1,n+2],[2,n+1],[3,n+6]],{m:2,b:n}),
   n=>q(`Compare the point (3, ${n+7}) with y = 2x + ${n}. Where is the observation relative to the line?`,'1 unit above the line.',['1 unit below the line.','Exactly on the line.','3 units above the line.'],`The prediction at x = 3 is ${n+6}; the observed height is one greater.`,[[3,n+7]],{m:2,b:n}),
   n=>num(`At one input a model predicts ${n+9} and the observation is also ${n+9}. What is the absolute prediction error for that observation?`,0,'Equal observed and predicted values give distance zero. This one match does not establish the fit at all other observations.')
  ],
  [
   n=>num(`For y = 2x + ${n}, observations are ${list([[1,n+3],[2,n+3],[3,n+7],[4,n+7]])}. How many observations lie above the line?`,2,'Compare at each x: the signed differences are 1, -1, 1, -1. Two positive differences mean two points above.',[[1,n+3],[2,n+3],[3,n+7],[4,n+7]],{m:2,b:n}),
   n=>num(`Three observed-minus-predicted errors are +${n}, -2, and +${n+1}. What is their total absolute error?`,2*n+3,`Add distances, not signed values: ${n} + 2 + ${n+1} = ${2*n+3}.`),
   n=>q(`Model A has errors +1, -1, +2, -2. Model B has +${n+3}, -${n+3}, +${n+4}, -${n+4} on the same four observations. Which has the smaller total absolute error?`,'A; adding error magnitudes gives the smaller total.',['B; larger distances indicate a closer fit.','They tie because both signed sums are zero.','A model cannot be compared when some errors are negative.'],`A totals 6. B totals ${4*n+14}. Both signed sums are zero, but cancellation does not make their distances equal.`),
   n=>q(`Every observation in a sample is about ${n} units above a proposed line. Which problem does this reveal?`,'The line systematically underpredicts the observed heights.',['The line systematically overpredicts the observed heights.','The fit is exact because all errors have the same sign.','The observations must all be recording errors.'],'Above the line means observed values exceed predictions. A consistent one-sided error is a reason to reconsider the model.'),
   n=>q(`Two errors from a fitted line are +${n+5} and -${n+5}. Their signed sum is zero. Does that mean both observations fit exactly?`,'No; both observations still have nonzero distance from the line.',['Yes; zero sum means every distance is zero.','Yes; negative errors cancel the actual measurements.','No; only the positive error should be counted.'],'Opposite errors cancel arithmetically, but each point is still away from the line. Use magnitudes to measure distances.')
  ],
  [
   n=>q(`In order of increasing x, a line has errors +${n}, 0, -${n}, 0, +${n}. What concern should be investigated?`,'A curved pattern may remain; the errors are not simply scattered around zero.',['The zero errors prove the line describes the entire pattern exactly.','A curved pattern cannot occur when errors include both signs.','Only the first observation can affect model suitability.'],'Positive errors at the ends and a negative error in the middle suggest the line misses a bend. Examine the original cloud and context.'),
   n=>num(`Five absolute errors are 0, 0, 0, 0, and ${5*n}. What is their mean absolute error?`,n,`Add the five distances to get ${5*n} and divide by 5 observations: ${n}. One unusual observation accounts for this entire total.`),
   n=>q(`On four ordinary observations, model A has error distance 0 each and B has distance 2 each. On a fifth unusual observation, A has distance ${n+10} and B has 0. Which model has the smaller total distance before and after excluding the fifth for comparison?`,'Before: B. After: A.',['Before: A. After: B.','Before and after: A.','Before and after: B.'],`With all five, A totals ${n+10} while B totals 8, so B is smaller. On the first four, A totals 0 and B still totals 8. Report sensitivity; this does not by itself justify deletion.`),
   n=>num(`An absolute prediction error is ${10*n} centimeters. Both data and model outputs are converted to meters. What is that same error in meters?`,n/10,`One meter is 100 centimeters, so ${10*n}/100 = ${n/10}. A smaller numeric value after conversion does not mean a physically closer fit.`),
   n=>q(`A model fits ${n+20} measurements taken only from weeks 1 through 4 with small errors. What does that establish about week 40?`,'Nothing definite about its accuracy there; good local fit does not guarantee distant predictions.',['The prediction at week 40 must be exact.','Every future measurement must stay on the same straight line.','The model becomes causal once the observed errors are small.'],'Fit describes the measurements checked. Far outside their range, growth or conditions may change; new evidence is needed.')
  ]
 ]},
 {slug:'linear-model-predictions',title:'Use Linear Models to Make Predictions',standard:'8.SP.3',forms:[
  [
   n=>num(`A fitted model is y = 3x + ${n}. What output does it predict at x = 2?`,n+6,`Substitute the requested input: 3(2) + ${n} = ${n+6}.`,[[1,n+4],[2,n+5],[3,n+9]],{m:3,b:n}),
   n=>num(`A tank model is V = ${n+30} - 2t, with liters V and minutes t. How many liters does it predict after 3 minutes?`,n+24,`Subtract the three-minute loss: ${n+30} - 2(3) = ${n+24} liters.`),
   n=>num(`A fitted cost rule is C = 4h + ${n}, where h is hours. What charge in dollars is predicted at h = 0?`,n,`The time-dependent part is 4(0) = 0. The starting charge is ${n} dollars.`),
   n=>num(`A model predicts ${n+2}.6 visitors. For a report rounded to the nearest whole visitor, what number should be written?`,n+3,`The decimal part is 0.6, so round upward to ${n+3}. The rounded prediction is still an estimate, not a guaranteed count.`),
   n=>q(`From ${n+15} observations, a line predicts 24 minutes for a new trip. What should "24 minutes" mean in the report?`,'An estimated duration, with actual duration possibly different.',['A guaranteed exact duration for every new trip.','A proof that the input caused the trip time.','A value measured directly even though the trip has not occurred.'],'A fitted model produces an estimate. Do not relabel it as an observed measurement or a guarantee.')
  ],
  [
   n=>num(`A fitted model is y = 2x + ${n}. For what input does it predict output ${n+12}?`,6,`Solve ${n+12} = 2x + ${n}: subtract ${n} to get 12 = 2x, then x = 6.`),
   n=>num(`Measurements were collected at inputs 2 and 5, and the fitted line is y = 2x + ${n}. What does it predict at the intermediate input x = 3?`,n+6,`This input is inside the measured range. The interpolated model estimate is 2(3) + ${n} = ${n+6}, not a newly measured observation.`,[[2,n+3],[5,n+11]],{m:2,b:n}),
   n=>q(`A model was fitted using inputs from 2 through 8. A prediction is requested at x = ${n+12}. How should this use be described?`,'Extrapolation beyond the observed input range.',['Interpolation inside the observed input range.','An exact observed measurement at that input.','A proof that the model is invalid at every input.'],'The requested input is greater than 8. It extends the model beyond the observed range, where additional caution is warranted.'),
   n=>num(`A distance model is D = 3t + ${n}, with t in minutes and D in meters. What distance does it predict at 90 seconds?`,n+4.5,`Convert 90 seconds to 1.5 minutes first. Then D = 3(1.5) + ${n} = ${n+4.5} meters.`),
   n=>num(`Two chosen points on a fitted line are (2, ${n+4}) and (6, ${n+12}). What output does this line predict at x = 8?`,n+16,`The slope is 8/4 = 2 and the intercept is ${n}. At input 8, the line gives 16 + ${n} = ${n+16}.`)
  ],
  [
   n=>num(`For planning, use the estimated cost C = 3v + ${n} dollars. A budget of $${n+20} must not be exceeded by the model prediction, and v is a whole number of visits. What is the greatest allowed v?`,6,`Subtract the fixed ${n} dollars: 3v <= 20. Six visits predict ${n+18}, within budget; seven predict ${n+21}, above budget. This budget check uses the model, not a guarantee of actual cost.`),
   n=>num(`Two cost models are A = 2h + ${n+12} and B = 5h + ${n}. For nonnegative whole hours h, what is the first hour when A predicts a strictly lower cost?`,5,`Set 2h + ${n+12} < 5h + ${n}; this reduces to 12 < 3h, so h > 4. They tie at 4; the first whole hour with A lower is 5.`),
   n=>num(`A temperature model is T = ${n+30} - 2h. At what first nonnegative whole hour does it predict a temperature strictly below ${n+18}?`,7,`Solve ${n+30} - 2h < ${n+18}. Then h > 6. At hour 6 it equals the threshold; hour 7 is the first whole hour below it.`),
   n=>num(`A planning model predicts y = 2x + ${n}. At x = 4, a planner uses a stated allowance of 2 units below or above the prediction. What is the lower end of this planning interval?`,n+6,`First predict 2(4) + ${n} = ${n+8}. Subtract the stated allowance 2 to get ${n+6}. This allowance is a planning assumption, not a proven bound on future errors.`),
   n=>q(`A seedling model H = 2w + ${n} was fitted during weeks 1 through 4. Someone predicts the height of a mature tree at week 400 with the same rule. Which response is most justified?`,'The arithmetic is possible, but extending early growth that far requires evidence that the model still applies.',['A fitted straight line guarantees the same growth forever.','The original short-range observations must all be incorrect.','Every extrapolation is automatically impossible to calculate.'],'A distant prediction may cross major changes in growth. Distinguish computing a number from justifying the model in that new setting.')
  ]
 ]}
];

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
 const root='public/content/math/course3';
 for(const pack of packs)for(const review of [false,true]) {
  const bank=buildBank(pack,review);
  bank.questions.forEach(item=>{
   item.skillTags=['graph','reasoning','application'];
   if(item.plot) {
    const src=`content/math/course3/images/unit6/${item.id}.svg`;
    fs.writeFileSync(`public/${src}`,renderPlot(item.plot,'Observations and model'));
    item.image={src,alt:`Scatter plot. Observations: ${list(item.plot.points)}.${item.plot.line?` Reference line: ${eq(item.plot.line.m,item.plot.line.b)}.`:''}`};
    delete item.plot;
   }
  });
  fs.writeFileSync(`${root}/test-sets/${bank.testId}.json`,JSON.stringify(bank,null,2)+'\n');
  console.log(bank.testId,bank.questions.length);
 }
 for(const [name,points,line,title] of [
  ['informal-fit',[[1,6],[2,6],[3,10],[4,10]],{m:2,b:3},'A line summarizes the cloud'],
  ['evaluate-fit',[[1,6],[2,7],[3,13],[4,10]],{m:2,b:3},'Compare each point with its prediction'],
  ['model-prediction',[[1,6],[2,8],[3,12],[5,17]],{m:3,b:2},'Predictions come from the line']
 ])fs.writeFileSync(`${root}/images/unit6/${name}.svg`,renderPlot({points,line},title));
}
