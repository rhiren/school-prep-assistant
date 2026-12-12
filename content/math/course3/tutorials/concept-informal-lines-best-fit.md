# Informal Lines of Best Fit

## A useful summary does not need to touch every dot

Real measurements vary. Two people can spend the same time practicing and earn
different scores. When the cloud of points is roughly straight, an informal
line of fit summarizes its overall direction and supports estimates.

It is not a dot-to-dot path, and it is not a promise that every output follows
an exact function. Look at the whole cloud before choosing a line.

![Points (1, 6), (2, 6), (3, 10), and (4, 10) sit near the reference line y = 2x + 3. Some observations lie above it and some lie below it.](content/math/course3/images/unit6/informal-fit.svg)

## Place a candidate through the middle of the pattern

The cloud rises from left to right, so a positive slope is sensible. A line
going downward would miss that overall pattern. The displayed line y = 2x + 3
predicts 5, 7, 9, and 11 at inputs 1, 2, 3, and 4. Its vertical distances from
the observations are 1, 1, 1, and 1.

An informal fitting routine is to choose a direction matching the cloud, place
the line through its middle, and check distances on both sides. Then adjust it
if it misses the pattern. A line does not need to pass through any particular
observation, and it need not pass through the origin.

If nearly every dot is above a proposed line, that line is predicting too low.
Moving it upward may improve the fit. If the cloud bends, adjusting one straight
line may not be enough to describe it well.

## Find the equation of a line you have chosen

Select two clear points on the line, preferably far enough apart to read well.
These can be convenient grid intersections rather than recorded observations.

Suppose the chosen points are (2, 7) and (6, 15). The slope is
(15 - 7)/(6 - 2) = 8/4 = 2. Use either point in y = 2x + b:

**7 = 2(2) + b, so b = 3.**

The candidate is y = 2x + 3. Check the second chosen point: 2(6) + 3 = 15.
Do not assume that 7 is the intercept: its input is 2, not zero.

If the slope changes while one point stays fixed, the intercept must change
too. A line of slope 3 through (2, 7) has b = 7 - 3(2) = 1. It is a different
line, y = 3x + 1, even though it shares that point.

## Compare candidates using a stated measure

For observations (1, 6), (2, 7), and (3, 10), compare A: y = 2x + 3 with
B: y = 2x + 5. A has vertical distances 1, 0, 1, totaling 2. B has distances
1, 2, 1, totaling 4. Under the stated total-distance comparison, A is closer.

This is one clear way to compare supplied candidates. It does not claim that
there is only one possible informal line or that we have computed a formal
least-squares regression. When a problem specifies a comparison measure,
use that measure consistently.

Simply having dots on both sides is not enough. A badly placed line could have
some dots above and some below while remaining far from nearly all of them.
Direction, distances, and the shape of the cloud all matter.

## Do not let one point dictate the entire story

Four points (1, 4), (2, 5), (3, 6), and (4, 7) follow y = x + 3. A fifth
point (5, 23) is unusually high. Forcing a line through the first and fifth
points can make it miss the main group badly.

Check the unusual record and its context. If it is valid, compare fits with
and without it and report the difference. Do not silently erase the point or
replace it with a value that would make the graph look tidier.

Likewise, the points (0, 2), (1, 3), (2, 6), and (3, 11) have rises 1, 3,
and 5. They suggest a curved pattern. One straight line may be an inadequate
summary over that entire range.

## Try it

1. A chosen line passes through (1, 5) and (4, 11). Find its slope and equation.
2. What does that line predict at x = 6?
3. All observations are about 3 units below a candidate. Which parallel change
   could improve it?
4. Does an unmeasured input have to produce the fitted line's predicted output?

Answers: 1. Slope 6/3 = 2; intercept 5 - 2(1) = 3, so y = 2x + 3.
2. 15, as a model estimate. 3. Move the line down about 3 units.
4. No. The line summarizes a pattern; actual new measurements can vary.
