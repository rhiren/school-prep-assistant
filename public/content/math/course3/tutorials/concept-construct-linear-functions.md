# Construct Linear Functions

## Build a rule that earns your trust

A linear rule is useful because it predicts outputs you have not measured yet. But it must first fit the information you were given. Your job is not just to pick an equation that looks familiar: find its rate, recover its starting value, and test it.

Use **y = mx + b**:

- x is the input quantity, with its units.
- y is the output quantity, with its units.
- m is the output change per one input unit.
- b is the output at input zero.

Before calculating, name the quantities. If x means hours and y means dollars, then m has units dollars per hour. Swapping the variables changes the meaning of the rule.

## Start with a graph: two points, two jobs

A straight graph contains (2, 8) and (4, 14). Neither point is on the y-axis, so neither output is automatically b.

First find the rate:

**m = (14 - 8) / (4 - 2) = 6 / 2 = 3.**

Now put one complete point into y = 3x + b:

**8 = 3(2) + b**, so **b = 2**.

Our rule is **y = 3x + 2**.

![A line through (2, 8) and (4, 14). Moving right 2 raises the output by 6, so the rate is 3. Continuing back to the y-axis gives (0, 2).](content/math/course3/images/construct-linear-rule.svg)

The slope triangle uses a run of 2, not 1. The line's starting height is 2, not the first listed output 8. The graph connects the three parts of the calculation: rise/run, a known point, and the y-intercept.

## Check every given point

For x = 2, the rule gives 3(2) + 2 = 8. For x = 4, it gives 3(4) + 2 = 14. Both match.

If a third measurement were (5, 18), the rule would fail: it predicts 17 at x = 5. Do not ignore that row. Either the data are not exactly linear or the proposed rule is wrong. In these exact-value exercises, a rule must fit every stated row.

## Construct from a table with uneven steps

| Minutes x | Distance y in meters |
| --- | --- |
| 0 | 5 |
| 2 | 13 |
| 5 | 25 |

The first rate is (13 - 5) / (2 - 0) = 8/2 = 4 meters per minute. The second is (25 - 13) / (5 - 2) = 12/3 = 4. They agree.

At x = 0 the distance is 5, so b = 5. The model is y = 4x + 5. For x = 3 it predicts 17 meters. Prediction is justified because the relationship is stated to be linear; a table of unknown measurements alone would not establish every missing value.

## Recover a starting amount that is not listed

A tank drains steadily. At 3 minutes it holds 26 liters; at 7 minutes it holds 18 liters.

The rate is (18 - 26) / (7 - 3) = -8/4 = -2 liters per minute. Use the sign: the volume is decreasing.

Substitute (3, 26) into y = -2x + b:

**26 = -2(3) + b**, so **b = 32**.

The tank started with 32 liters. Its rule while draining is y = -2x + 32. Check the second measurement: -2(7) + 32 = 18. The model reaches zero at 16 minutes and should not describe negative water after that.

## Fractional rates work the same way

A line has slope 0.5 and passes through (4, 7). Write 7 = 0.5(4) + b. Since 0.5 times 4 is 2, b = 5. The equation is y = 0.5x + 5.

You can check a fractional rate on the graph by moving right 2 and up 1. A rate need not be a whole number.

## Common traps to catch before submitting

**Using the first output as b:** valid only when that row's input is zero. Otherwise compute b = y - mx.

**Reversing rise and run:** divide the output change by the input change. Keep the order of the two points the same in numerator and denominator.

**Putting the starting value inside parentheses:** y = 3x + 5 is not y = 3(x + 5). The second expands to 3x + 15 and starts at 15.

**Forgetting repeated fees:** two separate taxi rides each pay a starting fee. One ten-mile ride and two five-mile rides need not cost the same.

## Apply the model

1. A linear function contains (1, 7) and (4, 16). Find its equation.
2. Use that equation to predict the output at x = 6.
3. A rectangle is 8 cm long and x cm wide. Write its perimeter y as a linear rule.
4. A taxi charges $11 for 2 miles and $20 for 5 miles. What do two separate 7-mile rides cost?

## Check the full reasoning

1. m = (16 - 7)/(4 - 1) = 3. Then b = 7 - 3(1) = 4, so y = 3x + 4.
2. y = 3(6) + 4 = 22.
3. Perimeter is two widths plus two lengths: y = 2x + 16, for positive widths. This is not the area rule 8x.
4. Rate = (20 - 11)/(5 - 2) = $3 per mile. Fee = 11 - 3(2) = $5. Each 7-mile ride costs 3(7) + 5 = $26, so two cost $52. Both rides include the fee.
