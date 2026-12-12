# Use Linear Models to Make Predictions

## Turn a model into an estimate

A fitted line connects an input with an estimated output. It is useful for
planning, but a prediction is not a measurement of something that has already
happened. First name the variables and units, then substitute the requested
input into the line's equation.

For y = 3x + 2, input x = 4 gives y = 3(4) + 2 = 14. Nearby observations
may not be exactly on that line; the prediction comes from the model.

![Measurements (1, 6), (2, 8), (3, 12), and (5, 17) near the reference line y = 3x + 2. At x = 4, the line predicts 14 although there is no observation at that input.](content/math/course3/images/unit6/model-prediction.svg)

## Use the input's units, not just its number

Suppose D = 3t + 2 models distance in meters with t in minutes. To predict
distance at 90 seconds, first convert: 90/60 = 1.5 minutes. Then
D = 3(1.5) + 2 = 6.5 meters.

Substituting 90 directly would describe 90 minutes, not the requested time.
The arithmetic could be correct for the wrong situation. The equation's
units are part of the givens.

For a decreasing model V = 32 - 2t, the predicted volume at 3 minutes is
32 - 6 = 26 liters. Keep the negative rate: the initial amount is reduced,
not increased, as time passes.

## Work backward when the output is specified

For y = 2x + 5, which input gives predicted output 17?

Write **17 = 2x + 5**. Subtract 5 to get 12 = 2x, then divide by 2:
x = 6. Substituting back confirms 2(6) + 5 = 17.

This is a prediction from the fitted relationship, not a guarantee that an
actual observation with output 17 must have precisely that input.

If the equation is not supplied but two points on the fitted line are, first
construct it. Points (2, 7) and (6, 15) give slope 8/4 = 2 and intercept 3.
That line predicts 19 at input 8. These chosen line points need not be raw data.

## Interpolation and extrapolation

An estimate inside the observed input range is interpolation. If observations
span x = 2 through x = 8, predicting at x = 5 is interpolation even if nobody
measured exactly at 5.

An estimate outside that range is extrapolation. Predicting at x = 20 extends
the model beyond the observations. It can be calculated, but its accuracy needs
additional justification. A seedling's first four weeks of growth do not prove
that the same growth rate continues for 400 weeks.

Neither term guarantees accuracy. The range is one part of judging whether
the model applies; context and the quality of the original fit also matter.

## Let the question decide how to round

A prediction of 6.6 visitors rounded to the nearest whole visitor is 7. But
rounding a budget constraint is a different job.

Suppose estimated cost is C = 3v + 5 dollars, the budget is $25, and visits v
must be whole numbers. The model condition 3v + 5 <= 25 gives v <= 20/3,
about 6.67. The greatest allowed count is 6, not 7: six predicts $23, while
seven predicts $26. This checks the budget under the model's assumption; actual
costs could require an additional allowance.

Strict inequalities also matter. Models A = 2h + 14 and B = 5h + 2 tie at
h = 4. For A to be strictly lower, h must exceed 4. The first whole hour is 5.
Do not report the equality point when the question asks for "less than."

## State uncertainty honestly

If a planner chooses an allowance of 2 units around a prediction of 14, the
planning interval is 12 through 16. This is an explicit planning assumption.
It is not a proven guarantee about future errors just because previous values
happened to be close to the line.

A clear report separates the model's estimate, any rounding or allowance, and
the evidence that supports using the model in this setting.

## Try and check

1. For y = 4x + 3, predict y when x = 2.
2. For the same rule, find x when predicted y = 23.
3. Observations span inputs 1 through 6. Is a prediction at 9 interpolation?
4. A model predicts 18 with a stated allowance of 3 either way. Give the interval.

Answers: 1. 11. 2. Solve 23 - 3 = 4x to get 5. 3. No; it is extrapolation.
4. 15 through 21, with no automatic guarantee that future observations stay there.
