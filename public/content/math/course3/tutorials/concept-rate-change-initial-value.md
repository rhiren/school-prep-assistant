# Rate of Change and Initial Value

## Separate the two pieces of a linear model

A gym charges $12 to join and $3 per visit. These numbers have different jobs. The 12 dollars are already owed before any visits. Each new visit adds another 3 dollars.

The equation is C = 3v + 12. Its **rate of change** is 3 dollars per visit. Its **initial value** is 12 dollars, the cost at v = 0.

The initial value answers "Where does the model start?" The rate answers "How much does the output change per one input unit?" Neither number can replace the other.

![Cost points at whole-number visits start at 12 dollars for zero visits and rise by 3 dollars each visit. A dashed guide shows the rate, not additional allowed inputs.](content/math/course3/images/rate-initial-value.svg)

Visits are counted in whole numbers. The solid points represent allowed visit
counts; the dashed guide makes the constant rate visible. It does not mean
someone attended half a visit.

## Read an equation with units

For a linear function y = mx + b, m is the rate and b is the initial value. Always attach units from the variables.

| Model | Rate | Initial value |
| --- | --- | --- |
| C = 3v + 12, dollars and visits | $3 per visit | $12 |
| V = 30 - 2t, liters and minutes | -2 liters per minute | 30 liters |
| H = 7, height in centimeters | 0 centimeters per input unit | 7 centimeters |

A negative rate means the output decreases as the input increases. A zero rate means the output stays constant. Both are valid linear rates.

## Use intervals, not row numbers

A linear table contains (2, 11) and (5, 23). The output rises by 12, but the input rises by 3, not 1. The rate is 12/3 = 4 output units per input unit.

The first listed output, 11, is not the initial value: its input is 2. To reach input zero, move backward two units. Subtract 2 times 4 from 11 to get 3. The complete rule is y = 4x + 3.

Check by going forward: at input 5, 4(5) + 3 = 23, matching the second row.

## Work backward through a decrease

A draining tank has 24 liters at minute 2 and 12 liters at minute 6. Its rate is (12 - 24)/(6 - 2) = -12/4 = -3 liters per minute.

Going backward from minute 2 to minute 0 means undoing two minutes of loss. Add 6 liters: the initial volume was 30 liters.

The algebra says the same thing: 24 = -3(2) + b, so b = 30. A useful sign check is that a tank draining from the start should have had more water earlier, not less.

## The first measurement need not be the initial value

A temperature model T = -2t + 20 is observed only from t = 5 onward. The model's initial value is still 20, meaning its output at t = 0. The first recorded value is T = -2(5) + 20 = 10.

Do not rename the first row "initial" unless the problem defines that row as time zero. The choice of input origin matters.

## Convert units before comparing rates

One machine makes 120 parts in 2 minutes. Its rate is 60 parts per minute. If a graph uses seconds, that same rate is 120/120 = 1 part per second.

The physical production has not changed; the numerical rate changed because the time unit changed. A slope written without units can hide a factor-of-60 mistake.

## Compare starting amounts and growth separately

Plan A costs $20 initially and $2 per session. Plan B costs $5 initially and $4 per session. A starts higher but grows more slowly. You cannot decide which is cheaper at every input by looking at just the rate or just the starting value.

At three sessions A costs 26 dollars and B costs 17 dollars. At ten sessions A costs 40 dollars and B costs 45 dollars. The starting advantage can eventually be overtaken by a higher rate.

## Try it

1. In D = 5t + 8, where D is meters and t is seconds, name both quantities with units.
2. A line passes through (2, 14) and (6, 6). Find its signed rate and initial value.
3. A machine produces 180 parts in 3 minutes. Find its rate in parts per second.
4. A line contains (-2, 1) and (4, 10). Find its output at zero.

## Check your reasoning

1. Rate: 5 meters per second. Initial value: 8 meters.
2. Rate = (6 - 14)/(6 - 2) = -2. Initial value = 14 - (-2)(2) = 18.
3. Three minutes is 180 seconds, so 180/180 = 1 part per second.
4. Rate = 9/6 = 1.5. Move two input units forward from -2: 1 + 1.5(2) = 4.
