export default {title:"Plane geometry", guide:"Split a shape along a diagonal or enclose it in a rectangle and subtract gaps. Triangle area needs the perpendicular height, not a tilted side. For a similar shape scaled by three, each of two dimensions triples so area grows by nine.", task:"A 10 by 6 rectangle loses a corner triangle with legs 4 and 3. Subtract 4 × 3 ÷ 2 from 60 to get 54.",
  questions(a,b,c,n) { return [
    [`A rectangle has sides ${a} and ${c}. Find perimeter.`, 2*(a+c), `Double the sum of adjacent side lengths.`],
    [`A triangle has base ${2*a} and height ${b}. Area?`, a*b, `Multiply base by perpendicular height and halve.`],
    [`A square has area ${b*b}. Find perimeter.`, 4*b, `Take the positive square root for side length and multiply by four.`],
    [`Two angles of a triangle are ${5*a} and 70 degrees. Third angle in degrees?`, 110-5*a, `Subtract both known angles from 180 degrees.`],
    [`A circle has diameter ${2*a}. What number multiplies pi in its area?`, a*a, `Halve the diameter and square the radius.`],
    [`A right triangle has legs ${3*a} and ${4*a}. Hypotenuse?`, 5*a, `Recognize the scaled 3, 4, 5 triangle or add squares and take the root.`],
    [`A 1-unit-wide frame surrounds a square picture of side ${a}. Frame area?`, b*b-a*a, `The outer side gains two units. Subtract the inner square from the outer.`],
    [`A convex polygon has ${c} sides. Interior angle sum in degrees?`, 180*(c-2), `Draw diagonals from one vertex to form two fewer triangles than sides.`],
    [`A trapezoid has parallel sides ${a} and ${c} and height ${b}. Area?`, b*b, `Average the parallel lengths and multiply by height.`],
    [`A square has diagonal ${2*a}. What is its area?`, 2*a*a, `The diagonal squared equals twice the side squared. Halve it.`],
    [`Similar triangles have sides in ratio 2:3. Smaller area is ${4*a}. Larger area?`, 9*a, `Square the length ratio for area ratio four to nine.`],
    [`An isosceles triangle has sides ${5*a}, ${5*a} and base ${6*a}. Find area.`, 12*a*a, `Bisect the base. Each half forms a scaled 3-4-5 triangle. Use height ${4*a} with the full base.`],
    [`A rectangle of perimeter ${4*b} has positive integer sides. Maximum area?`, b*b, `For fixed sum moving sides closer increases their product. The square wins.`],
    [`A right triangle has legs ${3*b} and ${4*b}. Radius of its inscribed circle?`, b, `Split from the circle center. Area equals radius times half the perimeter. Divide ${6*b*b} by ${6*b}.`],
    [`A square of side ${2*a} has each corner cut off by joining midpoints of adjacent sides. Area left?`, 2*a*a, `Each removed triangle has legs ${a}. Subtract four half-squares from the whole.`],
  ]; }
}
