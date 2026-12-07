import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { buildBank } from './generate_course3_unit5_graphs_comparisons.mjs';

const q=(questionText,answer,distractors,explanation)=>({questionText,correctAnswer:String(answer),distractors:distractors.map(String),explanation});
const num=(text,answer,explanation)=>q(text,answer,[answer-1,answer+1,answer+3].map(n=>Number(n.toFixed(6))),explanation);
const pi=(text,coefficient,explanation)=>q(text,`${coefficient} pi`,[`${coefficient+2} pi`,`${coefficient*2} pi`,`${coefficient+1} pi`],explanation);

export const packs=[
 {slug:'rate-change-initial-value',title:'Rate of Change and Initial Value',standard:'8.F.4',forms:[
  [
   n=>num(`In y = ${n}x + 12, what is the rate of change?`,n,`The coefficient of x is ${n}. Each input increase of 1 changes the output by ${n}; 12 is the initial value.`),
   n=>num(`A savings model is S = 4w + ${n+10}, with w in weeks and S in dollars. How many dollars were saved at week zero?`,n+10,`Substitute w = 0: S = 4(0) + ${n+10} = ${n+10}.`),
   n=>q(`A tank model is V = ${n+30} - 3t, with V in liters and t in minutes. What does -3 mean?`,'The volume decreases by 3 liters each minute.',['The tank starts with -3 liters.','The tank loses 3 minutes per liter.','The volume increases by 3 liters each minute.'],'The coefficient multiplies time, so its units are liters per minute. Its negative sign indicates a decrease.'),
   n=>num(`A straight graph passes through (0, ${n}) and (1, ${n+5}). What is the rate of change?`,5,`Rise/run = (${n+5} - ${n})/(1 - 0) = 5.`),
   n=>q(`Every input of a function gives output ${n}. Which rate and initial value describe it?`,`Rate 0; initial value ${n}.`,[`Rate ${n}; initial value 0.`,`Rate 1; initial value ${n}.`,'Neither can be determined.'],`The output never changes, so the rate is zero. At input zero, the output is still ${n}.`)
  ],
  [
   n=>num(`A linear table contains (2, ${n+8}) and (5, ${n+20}). What is its rate of change?`,4,'The output rises 12 across an input increase of 3, so the rate is 12/3 = 4.'),
   n=>num(`A linear function has rate 3 and output ${n+12} at input 4. What is its initial value?`,n,`Work back four input units: ${n+12} - 3(4) = ${n}.`),
   n=>num(`A line contains (2, ${n+18}) and (6, ${n+6}). What is its signed rate of change?`,-3,'The change is -12 over 4 input units. A decrease gives a negative signed rate: -12/4 = -3.'),
   n=>q(`A rental has equation C = ${n}h + 9, with hours h and dollars C. Which units belong to the rate and initial value?`,'Rate: dollars per hour; initial value: dollars.',['Rate: hours per dollar; initial value: hours.','Both are dollars per hour.','Rate: dollars; initial value: dollars per hour.'],'The rate converts hours to dollars through multiplication. The initial fee is already an amount of money.'),
   n=>num(`A pump adds ${n*6} liters every 3 minutes at a constant rate. How many liters per minute does it add?`,n*2,`Divide the total volume change by the time change: ${n*6}/3 = ${n*2} liters per minute.`)
  ],
  [
   n=>num(`A steady drain leaves ${n+24} liters at minute 2 and ${n+12} liters at minute 6. How many liters were in the tank at minute 0?`,n+30,`The rate is -12/4 = -3 liters per minute. Work backward 2 minutes: ${n+24} + 6 = ${n+30}.`),
   n=>q(`A sensor records a linear temperature model T = -2t + ${n+20}, but recordings began at t = 5. What does ${n+20} represent?`,'The modeled temperature at t = 0, not necessarily the first recorded temperature.',['The first recorded temperature at t = 5.','The temperature drop per minute.','The final temperature after all recordings.'],`Initial value means input zero. The first recorded value would be ${n+20} - 2(5) = ${n+10}, so it is different.`),
   n=>num(`A machine produces ${n*60} parts in 2 minutes at a constant rate. A graph uses seconds on its input axis. What slope, in parts per second, should that graph have?`,n/2,`Two minutes is 120 seconds. The slope is ${n*60}/120 = ${n/2} parts per second.`),
   n=>q(`Plan A charges $${n} per session plus $20 initially. Plan B charges $${n+2} per session plus $5 initially. Which statement compares rate and initial value correctly?`,'A has the smaller rate but the larger initial value.',['A has both the larger rate and larger initial value.','B has both the smaller rate and smaller initial value.','Equal initial values mean equal rates.'],`Compare ${n} with ${n+2} separately from 20 with 5. A starts higher but grows more slowly.`),
   n=>num(`A linear model has output ${n+1} at x = -2 and output ${n+10} at x = 4. What is its output at x = 0?`,n+4,`The rate is 9/6 = 1.5. From input -2 to 0 is a step of 2, so add 3 to ${n+1}: ${n+4}.`)
  ]
 ]},
 {slug:'interpret-linear-functions-context',title:'Interpret Linear Functions in Context',standard:'8.F.4',forms:[
  [
   n=>q(`A taxi fare is C = 3d + ${n}, with d in miles and C in dollars. What does ${n} represent?`,'The fixed charge before distance is added.',['The number of miles traveled.','The cost per mile.','The total cost of every ride.'],`At d = 0, C = ${n}. The 3d term accounts separately for distance.`),
   n=>num(`A notebook order costs C = 2b + ${n}, where b is the number of notebooks. What is the total cost for 4 notebooks?`,n+8,`Replace b by 4: C = 2(4) + ${n} = ${n+8}.`),
   n=>q(`A club charges $${n} per meeting plus a $6 enrollment fee. Which input values make sense for the number of meetings attended?`,'Nonnegative whole numbers.',['All negative numbers.','Only fractions between 0 and 1.','Every real number, including negative values.'],'Meetings attended are counted in whole numbers, and a count cannot be negative.'),
   n=>q(`A candle has height H = ${n+12} - 2t while burning, with t in hours. Which statement describes the graph?`,'It slopes downward because the height decreases over time.',['It slopes upward because time increases.','It is horizontal because 2 is constant.','It is vertical because there is one candle.'],'An increasing input can have a decreasing output. The rate is -2 centimeters per hour if height is measured in centimeters.'),
   n=>num(`A walk is modeled by D = 3t + ${n}, with time t in hours and distance D in kilometers from a landmark. What distance does the model give at t = 0?`,n,`At time zero, D = 3(0) + ${n} = ${n} kilometers. This may mean the walk starts away from the landmark.`)
  ],
  [
   n=>num(`A water tank holds ${n*4+12} liters and drains 4 liters per minute. After how many minutes does the linear draining model reach zero?`,n+3,`Solve 0 = ${n*4+12} - 4t. Dividing the initial volume by 4 gives ${n+3} minutes.`),
   n=>q(`A tank model is V = ${n+10} - 2t until empty. A prediction gives V = -4 liters. How should it be interpreted?`,'The prediction is outside the physical domain of the draining model.',['The tank contains negative water.','The tank must have refilled itself.','The negative answer proves every earlier prediction was wrong.'],'The formula can be evaluated beyond empty, but the physical draining situation cannot have negative volume.'),
   n=>num(`A rental charges a $${n} setup fee and $3 per hour. A bill totals $${n+15}. How many hours were rented?`,5,`Subtract the setup fee first, leaving 15 dollars for time. Then divide by 3 dollars per hour: 5 hours.`),
   n=>q(`A distance graph uses hours horizontally and kilometers vertically. A straight segment joins (1, ${n+4}) and (3, ${n+12}). What does its slope describe?`,'A distance increase of 4 kilometers per hour.',['An initial distance of 4 kilometers.','A time increase of 4 hours per kilometer.','A distance increase of 8 kilometers per hour.'],'The rise is 8 kilometers over a run of 2 hours. Rate = 8/2 = 4 kilometers per hour.'),
   n=>q(`A parking charge is C = 2h + ${n} for any duration h from 0 to 5 hours, including fractional hours. Which graph matches the stated model?`,'A continuous line segment over inputs 0 through 5.',['Only six isolated points at whole-number hours.','An entire line extending to negative parking times.','A vertical line at h = 5.'],'Fractional durations are allowed, so all inputs in the interval belong. The stated domain does not include times outside 0 through 5.')
  ],
  [
   n=>num(`Plan A costs $${n} initially plus $5 per visit. Plan B costs $${n+12} initially plus $3 per visit. At how many visits do the total costs match?`,6,`Set ${n} + 5v = ${n+12} + 3v. Subtract to get 2v = 12, so v = 6.`),
   n=>num(`A delivery costs $${n} plus $4 per box. Your budget is $${n+26}. What is the greatest whole number of boxes you can send?`,6,`After the fixed fee, 26 dollars remain. Six boxes cost 24 dollars; seven cost 28, which exceeds the remaining budget.`),
   n=>q(`A phone plan charges $${n} for the first 2 GB, then $3 for each additional GB. A student uses C = 3g + ${n} for all g >= 0. What is wrong?`,'It charges extra for the first 2 GB even though those are included.',['The model must charge an extra fee at zero GB.','Every phone plan has a single constant rate for all usage.','The fixed charge should always be multiplied by g.'],`For g <= 2 the charge is ${n}; for g > 2 it is ${n} + 3(g - 2). This is not one linear rule over the entire domain.`),
   n=>q(`A model predicts plant height H = 2w + ${n} for weeks 0 through 4 of an experiment. Which conclusion about week 40 is justified?`,'The formula can be evaluated, but its accuracy at week 40 is not established.',['The plant must follow the same growth rate forever.','A prediction outside the measured interval is automatically exact.','A linear model cannot predict any unmeasured value.'],'A useful model has a context and a domain of support. Extending far beyond the experiment requires evidence, not just arithmetic.'),
   n=>num(`A tank drains steadily from ${n+20} liters at minute 0 to ${n+8} liters at minute 4. How many liters remain at minute 6 if that same rate continues and the tank is not yet empty?`,n+2,`The rate is -12/4 = -3 liters per minute. At minute 6, volume = ${n+20} - 3(6) = ${n+2}, which is positive.`)
  ]
 ]},
 {slug:'volume-cylinders',title:'Volume of Cylinders',standard:'8.G.9',forms:[
  [
   n=>pi(`A cylinder has radius ${n} cm and height 3 cm. Give its exact volume in cubic centimeters, using pi.`,3*n*n,`V = pi r^2 h = pi(${n})^2(3) = ${3*n*n} pi cubic centimeters.`),
   n=>q(`A cylinder is ${n} cm tall with circular base radius 4 cm. Which expression gives its volume?`,`pi * 4^2 * ${n}`,[`2 * pi * 4 * ${n}`,`pi * 4 * ${n}`,`pi * ${n}^2 * 4`],'Volume is base area times height. The circular base area is pi times radius squared; circumference is not base area.'),
   n=>num(`A cylinder has diameter ${2*n} meters. What radius, in meters, belongs in V = pi r^2 h?`,n,`The radius is half the diameter: ${2*n}/2 = ${n}.`),
   n=>q(`A cylindrical box has radius ${n} cm and height 5 cm. Which units should describe its volume?`,'Cubic centimeters.',['Square centimeters.','Centimeters.','Centimeters per second.'],'Base area has square units. Multiplying by height adds a third length factor, giving cubic units.'),
   n=>num(`A cylinder has base area ${n*5} square meters and height 4 meters. What is its volume in cubic meters?`,n*20,`Multiply the already-given base area by height: ${n*5} * 4 = ${n*20}. Do not multiply by pi again.`)
  ],
  [
   n=>pi(`A can has diameter ${2*n} cm and height 5 cm. What is its exact volume in cubic centimeters, using pi?`,5*n*n,`First find radius ${n} cm. Then V = pi(${n})^2(5) = ${5*n*n} pi cubic centimeters.`),
   n=>num(`A cylinder has radius 2 cm and height ${n} cm. Use pi = 3.14. What is its volume in cubic centimeters?`,Number((12.56*n).toFixed(2)),`V = 3.14 * 2^2 * ${n} = ${(12.56*n).toFixed(2)} cubic centimeters. Square 2 before multiplying.`),
   n=>num(`A cylinder has volume ${9*n} pi cubic cm and radius 3 cm. What is its height in cm?`,n,`From ${9*n} pi = pi * 9 * h, cancel pi and divide by 9 to get h = ${n}.`),
   n=>num(`A cylinder has volume ${5*n*n} pi cubic cm and height 5 cm. What is its positive radius in cm?`,n,`Divide by 5 pi to find r^2 = ${n*n}. The positive square root is ${n}; a physical radius is positive.`),
   n=>pi(`A vertical cylindrical tank has radius ${n} meters and total height 8 meters. Water fills it to depth 3 meters. What is the water volume in cubic meters, using pi?`,3*n*n,`Use the water depth, not the full tank height: V = pi(${n})^2(3) = ${3*n*n} pi.`)
  ],
  [
   n=>num(`Cylinder A has radius ${n} cm and height 6 cm. Cylinder B has twice that radius and the same height. How many times A's volume is B's volume?`,4,'Radius is squared, so doubling radius multiplies base area and volume by 2^2 = 4, not 2.'),
   n=>pi(`A hollow cylindrical pipe has outer radius ${n+2} cm, inner radius ${n} cm, and length 5 cm. What is the volume of pipe material in cubic centimeters, using pi?`,5*((n+2)**2-n*n),`Subtract the hollow interior from the outer cylinder: pi[(${n+2})^2 - (${n})^2](5) = ${5*((n+2)**2-n*n)} pi. Squaring the difference of radii would be wrong.`),
   n=>num(`Cylinder A has radius ${n} cm and height 8 cm. Cylinder B has radius ${2*n} cm. What height in cm makes their volumes equal?`,2,`The new base area is four times as large, so height must be one fourth as large: 8/4 = 2 cm.`),
   n=>num(`A cylinder has radius 10 cm and height ${n} cm. Use pi = 3.14 and 1000 cubic cm = 1 liter. What is its capacity in liters?`,Number((0.314*n).toFixed(3)),`Volume = 3.14 * 100 * ${n} = ${314*n} cubic cm. Divide by 1000: ${(0.314*n).toFixed(3)} liters.`),
   n=>q(`A student finds the volume of a cylinder with diameter ${2*n} cm and height 4 cm by computing pi * (${2*n})^2 * 4. How does this compare with the correct volume?`,'It is four times the correct volume.',['It is twice the correct volume.','It is half the correct volume.','It is correct because diameter equals radius.'],`The student used a radius twice as large as the actual radius ${n}. Squaring that factor makes the result 4 times too large.`)
  ]
 ]},
 {slug:'unit-5-mixed-review',title:'Unit 5 Mixed Review',standard:'8.F.1-5;8.G.9',forms:[
  [
   n=>q(`A relation contains (${n}, 2), (${n}, 5), and (${n+1}, 7). Does it define y as a function of x?`,'No; one input is assigned two different outputs.',['Yes; all outputs are different.','Yes; every relation is a function.','No; functions cannot have three points.'],`Input ${n} receives both 2 and 5. The function rule requires exactly one output per allowed input.`),
   n=>q(`A mapping sends inputs 1, 2, and 3 all to output ${n}. Is that allowed in a function?`,'Yes; different inputs may share one output.',['No; every output must be different.','No; three inputs need three output values.','Yes; an input may also have several outputs.'],'The restriction is on outputs per input, not inputs per output.'),
   n=>num(`A straight function graph contains (0, ${n}) and (2, ${n+8}). What is the rate?`,4,`The output changes 8 over an input change of 2, so the rate is 4.`),
   n=>q(`For every real input, a function follows y = x^2 + ${n}. Is this a linear function?`,'No; equal input steps can have unequal output changes.',['Yes; it has one output per input.','Yes; the starting value is positive.','No; it is not a function.'],`At inputs 0, 1, 2 the outputs are ${n}, ${n+1}, ${n+4}, with unequal rises 1 and 3.`),
   n=>pi(`A cylindrical container has radius 3 cm and height ${n} cm. What is its exact volume in cubic centimeters, using pi?`,9*n,`V = pi * 3^2 * ${n} = ${9*n} pi cubic centimeters.`)
  ],
  [
   n=>num(`A linear table gives (2, ${n+6}) and (5, ${n+15}). What output does the same function have at input zero?`,n,`Rate = 9/3 = 3. Work backward from (2, ${n+6}): b = ${n+6} - 3(2) = ${n}.`),
   n=>q(`Function A is y = 2x + ${n+5}. Function B is a straight line through (0, ${n}) and (2, ${n+6}). Which comparison is correct?`,'A has the higher initial value; B has the higher rate.',['A has both the higher initial value and higher rate.','B has both the higher initial value and higher rate.','They have equal rates and initial values.'],`A starts at ${n+5} with rate 2. B starts at ${n} with rate 6/2 = 3. Compare these quantities separately.`),
   n=>num(`A cylinder has diameter ${2*n} cm and height 2 cm. What coefficient of pi gives its exact volume in cubic centimeters?`,2*n*n,`The radius is ${n}; V = pi * ${n*n} * 2 = ${2*n*n} pi. The requested coefficient is ${2*n*n}.`),
   n=>q(`A graph contains an open circle at (${n}, 2) and a solid point at (${n}, 5). Every other allowed input has exactly one included point. What is the output at x = ${n}?`,'5; only the solid point is included.',['2; open circles take priority.','Both 2 and 5.','There is no output.'],'An open circle is excluded from the graph. The solid point supplies the single output.'),
   n=>num(`A service charges $${n} initially plus $4 per hour. What total charge does its linear model predict for 3 hours?`,n+12,`Total cost = ${n} + 4(3) = ${n+12} dollars.`)
  ],
  [
   n=>q(`Measured points (0, ${n}), (2, ${n+4}), (4, ${n+8}) fit a line. The function's rule is unknown. Must every unmeasured point lie on that line?`,'No; a nonlinear function could agree at those measured inputs.',['Yes; three points prove a global linear rule.','Yes; every function is linear between measurements.','No; collinear points cannot belong to a function.'],'The measurements support a linear candidate, but without a stated rule they do not determine all other inputs.'),
   n=>num(`A rental plan A costs $${n} plus $5 per hour. Plan B costs $${n+12} plus $2 per hour. At what number of hours do the plans cost the same?`,4,`Solve ${n} + 5h = ${n+12} + 2h. Then 3h = 12, so h = 4.`),
   n=>num(`A cylindrical tank has volume ${16*n} pi cubic cm and height ${n} cm. What is its diameter in cm?`,8,`Divide by pi and height: r^2 = 16, so r = 4 cm. Diameter is twice radius: 8 cm.`),
   n=>q(`A container drains according to V = ${n*3+6} - 3t while water remains. What is a reasonable time domain in minutes?`,`0 <= t <= ${n+2}.`,['All real times, including negative times.',`0 <= t <= ${n*3+6}.`,`t >= ${n+2}, with no upper limit.`],`Time begins at zero and the tank empties when 3t = ${n*3+6}, giving t = ${n+2}. Negative volume after that is outside the model.`),
   n=>num(`A linear function contains (-1, ${n-2}) and (3, ${n+6}). Construct its rule and find the output at x = 5.`,n+10,`Rate = 8/4 = 2. The first point gives b = ${n-2} - 2(-1) = ${n}. Thus y = 2(5) + ${n} = ${n+10}.`)
  ]
 ]}
];

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  for(const pack of packs)for(const review of [false,true]) {
    const bank=buildBank(pack,review);
    bank.description='Apply the concept, check units and assumptions, and explain the reasoning.';
    bank.questions.forEach(q=>{q.skillTags=pack.slug==='volume-cylinders'?['geometry','volume','reasoning']:pack.slug==='unit-5-mixed-review'?['functions','volume','reasoning']:['functions','linear-models','reasoning'];});
    fs.writeFileSync(`public/content/math/course3/test-sets/${bank.testId}.json`,JSON.stringify(bank,null,2)+'\n');
    console.log(bank.testId,bank.questions.length);
  }
}
