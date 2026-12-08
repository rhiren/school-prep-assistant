# Clusters and Outliers

## Notice concentrations and exceptions

When measurements are plotted, some points may gather close together while
others sit apart. A **cluster** is a concentration of nearby observations.
An **outlier** is an observation that is unusual relative to the pattern being
studied. What counts as unusual depends on the context and the rest of the data.

![Observations (1, 3), (2, 4), and (3, 3) form a lower-left cluster; (7, 10), (8, 11), and (9, 10) form an upper-right cluster. Point (4, 16) lies apart from both.](content/math/course3/images/unit6/clusters-outliers.svg)

The picture suggests two groups and a high unusual point. It does not tell us
what created the groups, or whether the high point is an error. Those are
questions to investigate using the original records and measurement conditions.

## Use both coordinates

The first three observations lie in 1 <= x <= 3 and 3 <= y <= 4. A point at
(2, 12) would not belong to that rectangle just because its x-value fits.
Both the horizontal and vertical conditions must hold.

When a boundary is inclusive, a point on the boundary counts. In the rectangle
1 <= x <= 3 and 3 <= y <= 4, both (1, 3) and (3, 4) are included. This is useful
for counting a specified region without relying on a vague impression of a
cluster's edge.

## Separated in x versus far from a trend

Consider (1, 3), (2, 5), (3, 7), and (10, 21). The last point is isolated on
the right, but all four satisfy y = 2x + 1. It extends the same straight trend.
Being the largest observation in x does not automatically mean contradicting
the trend.

Now consider an additional point (2, 15). The reference line predicts y = 5
at x = 2. That observation is 10 units above the line. This is a different
kind of unusual behavior from simply having a large input.

Always state what you are comparing: distance from a concentration of points,
or vertical distance from a specified line. These need not identify the same
observation.

## Calculate a vertical deviation

For a reference line y = 2x + 3, compare (1, 6), (2, 7), and (3, 13).

| Point | Predicted y | Actual minus predicted | Distance |
| --- | --- | --- | --- |
| (1, 6) | 5 | +1 | 1 |
| (2, 7) | 7 | 0 | 0 |
| (3, 13) | 9 | +4 | 4 |

The third point is farthest vertically from that line. A signed difference
tells which side of the line the point lies on; its absolute value gives the
distance. Two differences +8 and -8 average to zero, but both points are still
8 units away. Cancellation is not evidence that a line fits closely.

## Investigate rather than erase

An unusual point might be a genuine rare case, a different measurement condition,
or a recording error. Check the source before deciding what to do.

If a source sheet says 6 grams but a typed table says 60 grams, and the source
has been verified, correct the record to 6 and document the change. If a repeated
measurement confirms 60 grams, do not silently replace it with a typical value.
Report it and investigate why it differs.

A sensible report can describe conclusions both with and without an unusual
verified observation. That shows how much the conclusion depends on it without
pretending the observation never existed.

## An unusual value can affect a summary

The outputs 4, 5, 6, and 17 have mean (4 + 5 + 6 + 17)/4 = 8. Without 17,
the mean is (4 + 5 + 6)/3 = 5. Removing that value lowers the mean by 3.
The arithmetic shows an effect, not permission to delete valid data.

Also be cautious about explaining clusters. Two groups in a student data set
do not prove two ages or two schools unless those labels were recorded. A unit
conversion does not create a new group: converting all meters to centimeters
changes the numbers, not which students supplied the measurements.

## Try it, then check

1. How many of (2, 4), (3, 5), (4, 4), (4, 8) lie in 2 <= x <= 4,
   4 <= y <= 5?
2. For y = 3x + 1, how far vertically is (2, 12) from the line?
3. Which departs from y = x + 2: (20, 22) or (3, 11)?
4. Does a verified rare result have to be a mistake?

Answers: 1. Three; the fourth is too high. 2. The prediction is 7, so the distance
is 5. 3. (3, 11), since its predicted height is 5; (20, 22) fits exactly.
4. No. Preserve and explain verified data rather than deleting by appearance.
