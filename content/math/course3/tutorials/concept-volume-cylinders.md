# Volume of Cylinders

## Fill a circular base upward

A cylinder has two parallel congruent circular bases and a height between them. Imagine filling it with thin circular layers. Each layer has the same area, so the total volume is **base area times height**.

For a circle of radius r, base area is pi r^2. Therefore:

**V = pi r^2 h**

Here r is the radius, not the diameter. The height h is the perpendicular distance between the bases. Volume measures the space inside, not the area of the outside surface.

![A cylinder with a radius segment from the center to the rim of its circular base, a diameter across the whole base, and vertical height. The base area is pi r squared and volume is base area times height.](content/math/course3/images/cylinder-volume.svg)

## Radius comes first

A can has diameter 8 cm and height 5 cm. Its radius is 8/2 = 4 cm.

Calculate in a clear order:

1. Square the radius: 4^2 = 16.
2. Multiply by height: 16 times 5 = 80.
3. Include pi: V = 80 pi cubic centimeters.

This is the exact answer. If the question says to use pi = 3.14, the approximation is 80 times 3.14 = 251.2 cubic centimeters. Do not replace pi with a rounded value unless the question requests an approximation.

## Units are part of the answer

The radius squared has square centimeters. Multiplying by height in centimeters gives cubic centimeters. Writing square centimeters would describe an area, not a volume.

If base area is already given, use it directly. A cylinder with base area 20 square meters and height 3 meters has volume 20 times 3 = 60 cubic meters. Do not multiply by pi again: the circular area has already been calculated.

## Find a missing height or radius

For a cylinder with V = 72 pi cubic cm and r = 3 cm:

72 pi = pi times 3^2 times h. Cancel pi and divide by 9 to obtain h = 8 cm.

For V = 80 pi cubic cm and h = 5 cm:

80 pi = pi times r^2 times 5. Divide by 5 pi to get r^2 = 16. The positive radius is r = 4 cm. If asked for the diameter, double that result to get 8 cm.

The order matters: dividing gives the squared radius, not the radius itself.

## Partly filled and hollow cylinders

A tank of radius 2 m is 10 m tall, but water reaches only 3 m deep. The water is itself a cylinder of height 3 m. Its volume is pi times 2^2 times 3 = 12 pi cubic meters. Using height 10 would give the tank's full capacity instead.

A hollow pipe has outer radius 4 cm, inner radius 2 cm, and length 5 cm. The material volume is the outer cylinder minus the hole:

**pi times (4^2 - 2^2) times 5 = 60 pi cubic cm.**

Do not use (4 - 2)^2. Subtract the two base areas, not the radii before squaring.

## Scaling can surprise you

Doubling height while radius stays fixed doubles volume. Doubling radius while height stays fixed multiplies volume by four, because the radius is squared.

To keep the same volume after doubling radius, divide height by four. A cylinder with height 8 cm would need new height 2 cm.

This also explains a common error: using diameter as though it were radius makes the computed volume four times too large, not twice too large.

## Capacity conversions

Use 1000 cubic centimeters = 1 liter. A cylinder of radius 10 cm and height 4 cm has approximate volume 3.14 times 100 times 4 = 1256 cubic cm. Its capacity is 1256/1000 = 1.256 liters.

Convert after calculating volume in consistent length units. Mixing centimeters for radius and meters for height without converting produces an incorrect volume.

## Try it, then check

1. Find the exact volume for diameter 6 cm and height 4 cm.
2. A cylinder has volume 100 pi cubic cm and radius 5 cm. Find its height.
3. If its radius triples while height stays fixed, by what factor does volume change?
4. A tank has radius 3 m and water depth 2 m. Find its exact water volume.

Answers: 1. Radius 3 gives 36 pi cubic cm. 2. Divide 100 by 25 to get 4 cm. 3. The factor is 3^2 = 9. 4. Use depth 2: pi times 9 times 2 = 18 pi cubic m.
