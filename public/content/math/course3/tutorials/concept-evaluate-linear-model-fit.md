# Evaluate the Fit of a Linear Model

## Ask how far the predictions miss

A line can point in the right direction and still make poor predictions. To
evaluate it, compare each recorded output with the line's prediction at the
same input. Do not compare a point with a prediction at some other x-value.

For the line y = 2x + 3, the observation (3, 13) has predicted output 9.
The recorded height 13 is four units above that prediction.

![Observations (1, 6), (2, 7), (3, 13), and (4, 10) compared with y = 2x + 3. The third point is noticeably above its predicted height.](content/math/course3/images/unit6/evaluate-fit.svg)

## Keep sign and distance separate

The signed error is **observed output minus predicted output**. A positive
error means the point is above the line; a negative error means it is below.
The absolute error is the vertical distance, which cannot be negative.

| Input | Observed y | Predicted y = 2x + 3 | Signed error | Distance |
| --- | --- | --- | --- | --- |
| 1 | 6 | 5 | +1 | 1 |
| 2 | 7 | 7 | 0 | 0 |
| 3 | 13 | 9 | +4 | 4 |
| 4 | 10 | 11 | -1 | 1 |

For the last point, 10 - 11 = -1 describes its side of the line. Its distance
is 1. If you use predicted minus observed instead, the signs reverse, so read
the question's stated convention before answering.

## Summarize error without hiding it

The total absolute error above is 1 + 0 + 4 + 1 = 6. Dividing by four
observations gives a mean absolute error of 1.5 output units.

Why not simply add the signed errors? Consider +8 and -8. Their sum is zero,
but both observations are eight units away from the line. Cancellation is not
the same as accurate predictions.

When comparing models on the same observations, a smaller total absolute error
means smaller distances under that particular comparison rule. Use the same
records and units for both models. A raw total from a different-sized sample
is not automatically a fair comparison.

## Look for a pattern in the errors

Suppose every observation is about 4 units above the line. The line is
systematically predicting too low. That is a different concern from errors
that are small and mixed on either side.

Now imagine errors +3, 0, -3, 0, +3 in increasing input order. They are positive
at both ends and negative in the middle. This can suggest a curve that the line
misses. Examine the original plot instead of relying on a single total.

A good evaluation therefore considers both typical error size and structure.
A low numerical total alone does not establish that a model is appropriate for
every purpose, input range, or population.

## Test sensitivity to an unusual observation

On four ordinary observations, A has zero distance and B has distance 2 each.
On a fifth unusual observation, A has distance 12 and B has zero. Across all
five records, A totals 12 and B totals 8, so B has the smaller total.

On only the first four records, A totals zero and B still totals 8. The preferred
candidate changes. This tells us that the unusual observation is influential.
It does not prove that deleting it is justified. Verify the record and report
how the conclusion depends on it.

If one error is 50 and four others are zero, the mean absolute error is 10.
That summary can hide that almost all the error comes from a single point.
Keep the individual observations in view.

## Respect units and the range of evidence

An error of 30 centimeters becomes 0.3 meters after conversion. It is the same
physical distance, not an improved prediction. Convert observations, model
outputs, and error units consistently before comparing results.

A line that fits weeks 1 through 4 closely has been checked over that range.
Its accuracy at week 40 is not established. New conditions, changing growth,
or a different population can make a locally useful model inappropriate.

## Practice

1. For y = 3x + 2 and observation (2, 6), find the signed error and distance.
2. Errors are +2, -3, and +1. Find their total absolute error.
3. What is the mean absolute error for distances 0, 0, 0, 0, and 15?
4. Does a zero signed sum prove all observations lie on the line?

Answers: 1. Prediction 8; signed error -2 and distance 2. 2. 2 + 3 + 1 = 6.
3. 15/5 = 3. 4. No; positive and negative errors may cancel.
