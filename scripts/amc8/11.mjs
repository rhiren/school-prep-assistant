export default {title:"Data & coordinates", guide:"A mean of eight across six scores fixes their sum at 48. If five total 39, the last is nine. A median instead needs sorted data. For graphs mark the change in each coordinate before dividing rise by run.", task:"From (2,5) to (6,17) the rise is 12 and run 4. Slope is 3. Go back two x units to find the intercept −1.",
  questions(a,b,c,n) { return [
    [`Find the mean of ${a}, ${b} and ${c}.`, b, `The extremes are equally far from the middle value.`],
    [`Find the median: ${c}, 1, ${a}, 2, ${b}.`, a, `Sort the values and take the third of five.`],
    [`Scores run from ${a} to ${4*b} including both. Range?`, 4*b-a, `Subtract the smallest score from the largest.`],
    [`Point (${b}, ${a}) reflects across the y-axis. New x-coordinate?`, -b, `A vertical mirror reverses the horizontal sign.`],
    [`A table shows ${a} votes Monday and ${3*a} Tuesday. What percent came Tuesday?`, 75, `Divide Tuesday votes by the two-day total.`],
    [`A line joins (1, 2) and (4, ${3*a+2}). Slope?`, a, `Subtract y coordinates and divide by the run of three.`],
    [`Five numbers average ${b}. Four sum to ${4*a}. Fifth number?`, 5*b-4*a, `Multiply average by five then remove the known total.`],
    [`A line of slope ${a} passes through (2, ${3*a+1}). Find its y-intercept.`, a+1, `Move two steps left subtracting twice the slope.`],
    [`Find the distance from (1, 2) to (${3*a+1}, ${4*a+2}).`, 5*a, `Coordinate differences form legs of a scaled 3-4-5 right triangle.`],
    [`The mean of ${a} values is 12. Adding one value raises the mean to 13. New value?`, 13+a, `Subtract the old sum from the new sum including the extra value.`],
    [`A group of ${a} scores averages 8 and ${2*a} other scores average 14. Combined mean?`, 12, `Weight the second mean twice as heavily and divide the weighted sum by three.`],
    [`The midpoint of A(−2, 5) and B is (${a}, 3). Find the x-coordinate of B.`, 2*a+2, `Double the midpoint coordinate then subtract the known coordinate.`],
    [`Lines y = 2x + ${a} and y = ${4*a} − x meet. Common y-value?`, 3*a, `Equate expressions, solve for x, then substitute into either equation.`],
    [`A data set of ${b} numbers averages 20. Removing its largest number gives mean 18. Number removed?`, 2*b+18, `Subtract eighteen times the reduced count from twenty times the original count.`],
    [`A triangle has vertices (0,0), (${b},${a}), (${a},${b}). Area?`, 2*(a+1), `Enclose in a square of side ${b}. Subtract two right triangles with legs ${a} and ${b} and a corner triangle of legs two.`],
  ]; }
}
