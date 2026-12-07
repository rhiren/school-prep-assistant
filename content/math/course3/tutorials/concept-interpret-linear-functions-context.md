# Interpret Linear Functions in Context

## An equation tells a story with limits

The rule V = 24 - 3t can describe a tank starting with 24 liters and losing 3 liters per minute. Reading the rule means more than identifying its two numbers. Ask what t and V measure, which inputs are possible, and when the rule stops matching the situation.

At t = 0 the tank contains 24 liters. At t = 4 it contains 12 liters. At t = 8 it is empty. At t = 10 the formula gives -6, but that is not a physical water volume. The draining model applies only until the tank empties.

![The tank's volume graph descends from (0, 24) to (8, 0). Only the segment from 0 to 8 minutes is part of the physical model.](content/math/course3/images/linear-context-domain.svg)

## Translate each part into the situation

For C = 4h + 7, with h in rental hours and C in dollars:

- 7 dollars is the fixed charge, even before time is added.
- 4 dollars per hour is the extra charge for each hour.
- C is a total charge, not a rate.
- C at h = 3 is 4(3) + 7 = 19 dollars.

If a bill is 27 dollars, reverse the calculation. Subtract the fee first: 27 - 7 = 20. Then divide by the hourly rate: 20/4 = 5 hours. Dividing the entire bill by 4 would mistakenly treat the fee as time-based cost.

## Decide whether the input is counted or measured

The number of notebooks bought is a count. Reasonable inputs are 0, 1, 2, 3, and so on, not -2 or 3.6 notebooks. Its graph consists of separate points at allowed whole-number inputs.

Parking time can include fractional hours. If the stated pricing rule applies to any duration from 0 to 5 hours, the graph is a continuous segment over that interval. Do not silently round time unless the price policy says to do so.

The same equation shape can represent different domains. The context decides which inputs belong.

## Recognize where a single linear rule fails

A phone plan costs $10 for up to 2 GB, then $3 for each additional GB. It is not C = 3g + 10 for all usage: that would add $6 at 2 GB even though the first 2 GB are included.

For 0 through 2 GB, the charge is 10 dollars. Above 2 GB, it is 10 + 3(g - 2). The rate changes after 2 GB, so the whole pricing plan is not one constant-rate function.

Likewise, a plant growing steadily during a four-week experiment need not keep that rate forever. Evaluating a formula at week 40 is arithmetic; establishing that the prediction is realistic requires further evidence.

## Compare plans at the requested input

Plan A costs $5 initially plus $5 per visit. Plan B costs $17 initially plus $3 per visit. To find when the costs match, solve 5 + 5v = 17 + 3v. Subtract 3v and 5 to get 2v = 12, so v = 6.

Check both totals: A is 5 + 30 = 35; B is 17 + 18 = 35. Equality is not the same as "cheaper." Before six visits A is cheaper; after six, B is cheaper.

## Apply a whole-number constraint

A delivery costs $6 plus $4 per box, and your budget is $32. Subtract the fee to leave $26. Dividing by 4 gives 6.5 boxes, but boxes must be whole numbers. You may send six boxes for $30. Seven would cost $34, beyond the budget.

Do not round 6.5 up just because it is halfway. The goal is the greatest allowed whole number that stays within the budget, so test the neighboring values against the context.

## Practice interpreting, not just calculating

1. For H = 18 - 2t, a candle's height in centimeters after t hours, when does it reach zero?
2. Does the same model describe the candle at t = 12?
3. A membership costs $8 plus $3 per visit. How many visits give a $26 bill?
4. With a $28 budget, what is the greatest allowed number of visits?

## Explain your answers

1. Solve 18 - 2t = 0: t = 9 hours.
2. No. It predicts negative height after nine hours, outside the burning interval.
3. Subtract 8, then divide 18 by 3: six visits.
4. (28 - 8)/3 is about 6.67, so six visits. Seven cost $29 and exceed the budget.
