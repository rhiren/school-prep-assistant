# Linear and Nonlinear Functions

## Increasing is not the same as linear

A plant grows, a square gets larger, and a savings account increases. Those observations tell you a direction, but they do not tell you whether the rate is constant.

A **linear function** has a constant rate of change. Its equation can be written as **y = mx + b**, and its graph lies on one nonvertical straight line. The number m is the rate; b is the output when x = 0. A nonlinear function does not have one constant rate across its whole domain.

Both types are functions: each allowed input must still have exactly one output. A curved graph can be a function. A vertical line is not a function of x, even though it is straight.

## Look at equal steps

Compare y = 3x + 1 with y = x^2 + 1.

| Input x | Linear output: 3x + 1 | Nonlinear output: x^2 + 1 |
| --- | --- | --- |
| 0 | 1 | 1 |
| 1 | 4 | 2 |
| 2 | 7 | 5 |
| 3 | 10 | 10 |

The first output changes by 3, then 3, then 3. The second changes by 1, then 3, then 5. Both grow, and they even share two points, but only the first grows at a constant rate.

![Two coordinate graphs: y = 3x + 1 is a straight line with equal rises of 3; y = x^2 + 1 is curved, with rises 1, 3, and 5 over equal input steps.](content/math/course3/images/linear-versus-nonlinear.svg)

Read the x-axis steps before comparing heights. On both graphs, the horizontal steps from 0 to 1, 1 to 2, and 2 to 3 are equal. That is why comparing output changes is valid here.

## Unequal input steps require division

Suppose a table contains (0, 4), (2, 10), and (5, 19). The output jumps are 6 and 9. Does that rule out a line? No: the input jumps are different too.

- First interval: rate = (10 - 4) / (2 - 0) = 6 / 2 = 3.
- Second interval: rate = (19 - 10) / (5 - 2) = 9 / 3 = 3.

Both rates are 3, so these points fit the rule y = 3x + 4. Use **change in output divided by change in input**, not just the output change.

Now change the final output to 16. The second rate becomes (16 - 10) / (5 - 2) = 6 / 3 = 2. The first rate is still 3. No single line fits all three points, despite the equal output jumps of 6.

## Zero and negative rates count

The rule y = 7 is linear: it is y = 0x + 7. Its horizontal graph has zero rate. Repeated outputs are allowed because each input still has only one output.

A tank with V = 24 - 2t loses 2 liters each minute. Its rate is -2, so it is linear while it drains. The physical model applies from t = 0 through t = 12, when it becomes empty. Do not extend the story to negative water volumes.

## Simplify before deciding

Parentheses alone do not make a function nonlinear. For example, y = 4(x + 3) expands to y = 4x + 12, which has constant rate 4.

Usually a squared input gives a nonlinear rule, such as y = x^2 + 1. But check whether squared terms cancel. In y = (x + 2)^2 - x^2, expanding gives x^2 + 4x + 4 - x^2 = 4x + 4. The resulting function is linear.

This is a challenge idea: classify the whole simplified rule, not one symbol inside it.

## What a small table can and cannot prove

Three collinear measurements are **consistent with** a line. They do not prove that an unknown function is linear at every unmeasured input. A curve could pass through the same measured points and bend between them.

One inconsistent point is enough to reject a proposed linear model. For y = 2x + 3, the point (4, 12) does not fit because the rule predicts 11, not 12.

A graph made from two straight segments is also not necessarily one linear function. If the segments have different slopes, the full graph changes rate, even if the segments meet without a gap.

## Try, explain, then check

1. Could (0, 6), (2, 12), and (5, 21) lie on one line?
2. Could (0, 6), (2, 12), and (5, 18) lie on one line?
3. A quantity doubles each hour. Is a constant multiplier enough to call it linear?
4. Classify y = 3(x - 2).

## Reasoning check

1. Yes. The rates are 6/2 = 3 and 9/3 = 3. The points fit y = 3x + 6.
2. No. The rates are 6/2 = 3 and 6/3 = 2. They disagree.
3. No. Starting with 2 gives 2, 4, 8, 16: the hourly increases are 2, 4, 8. A constant ratio is different from a constant additive rate.
4. Linear. Distribute to get y = 3x - 6. Its rate is 3 and its starting value is -6.
