// Each row: lesson number, prompt, answer, reasoning.
export default [
[
[7,"How many four-letter strings of A and B contain no adjacent A's?",8,"Group by zero, one or two A's. There are 1, 4 and 3 possibilities. Three A's would force neighbors."],
[2,"A positive integer has exactly six divisors. Four of them are 1, 2, 3 and 6. What is the least possible integer?",12,"A multiple of six is required. Six has four divisors. Twelve has 1, 2, 3, 4, 6, 12."],
[5,"A clock gains 4 minutes every 3 real hours. Set correctly at noon, it first reads 9:12 PM that evening. How many real minutes have elapsed?",540,"Every 180 real minutes appears as 184. The displayed 552 minutes are three such periods."],
[9,"A square of side 12 contains a triangle with vertices at its bottom left corner, the midpoint of its top edge, and its bottom right corner. What fraction of the square is outside the triangle, in percent?",50,"The triangle has the full base and full height, so occupies half the square."],
[8,"A fair coin is tossed four times. Given the first toss is heads, what is the probability of exactly two heads overall, expressed as a numerator over 8?",3,"Of the eight equally likely endings, choose one of three places for the remaining head."],
[3,"What is the final digit of 1! + 2! + 3! + ... + 20! ?",3,"Every factorial from five onward ends in zero. The first four sum to 33."],
[12,"A drawer has 6 identical pairs of gloves, each with one left and one right glove. How many blind draws guarantee three usable pairs?",9,"In eight draws six lefts and two rights can fail. Nine force at least three of each hand."],
[7,"How many paths from (0,0) to (5,4) using only unit right or up steps pass through exactly one of (1,1) and (3,2)?",58,"Through the first point: 2 × 35 = 70. Through the second: 10 × 6 = 60. Through both: 2 × 3 × 6 = 36. Subtract twice the overlap to obtain 58."]],
[
[6,"A collection contains only 5-cent and 10-cent coins worth 135 cents. There are 17 coins. How many are dimes?",10,"Seventeen nickels total 85 cents. Each replacement adds five cents, so ten replacements are needed."],
[11,"Five distinct positive integers have median 7 and mean 8. How large can the largest integer be?",22,"Minimize the other four as 1, 2, 7, 8. Their sum is 18, leaving 22 from 40."],
[10,"A solid 3 by 3 by 3 cube of unit cubes loses all eight corner cubes. Find its new surface area.",54,"Each removed corner hides three outside faces and exposes three new faces. The surface area is unchanged."],
[4,"A tank is one-third full. After 12 liters are added, it is three-fifths full. Capacity in liters?",45,"The change is four fifteenths. Divide twelve by four then multiply by fifteen."],
[2,"How many positive factors of 360 are perfect squares?",4,"The factorization is 2 cubed times 3 squared times 5. Choose exponent zero or two for each of 2 and 3, and zero for 5."],
[7,"How many arrangements of the letters in LEVEL have the two L's together?",12,"Treat LL as one block alongside E, E and V. Divide 24 orders by two for the identical E's."],
[8,"Two fair standard dice are rolled. Given their sum is even, how many of the possible ordered outcomes have a product divisible by 4?",9,"An even sum requires equal parity. Odd pairs fail; every even pair works. There are three choices per die."],
[12,"Each move adds one to exactly two of three counters starting at 0, 0, 0. What is the minimum number of moves that makes all three equal and at least 11?",18,"The total stays even, so the equal value must be even. Twelve each takes 18 moves. Select each pair six times."]],
[
[4,"A price is cut 25%. By what percent must the reduced price rise to reach 120% of the original?",60,"Start at 100. Going from 75 to 120 requires 45 more, which is 60% of 75."],
[3,"A positive number of candies leaves 2 extra in groups of 5 and 1 extra in groups of 7. What is the smallest possible count?",22,"Test 2, 7, 12, 17 and 22. The last is three sevens plus one."],
[5,"A runner covers the first third of a route at 6 mph and the rest at 12 mph. Average speed in mph?",9,"Choose 18 miles. Six miles and twelve miles each take one hour, so divide 18 by two."],
[9,"A rectangle has integer sides, area 96 and perimeter 40. What is the square of its diagonal?",208,"The sides sum to 20. Subtract twice the product from 400 to get the sum of squares."],
[6,"Find the sum of all positive integers x satisfying (x − 4)(x − 9) less than zero.",26,"The factors have opposite signs only strictly between four and nine. Add 5, 6, 7 and 8."],
[7,"A 2 by 3 grid of unit cells is colored with two colors. How many colorings have exactly one red cell per row and at most one red cell per column?",6,"Choose any of three columns for the first red. The other row has two choices."],
[10,"A 6 by 6 by 6 cube is built from unit cubes. Remove every cube touching two or more exterior faces. How many remain?",160,"Remove eight corners and four noncorner cubes per edge. Subtract 56 from 216."],
[2,"How many integers from 1 through 1000 are divisible by exactly one of 6 and 10?",200,"There are 166 multiples of six and 100 of ten. The 33 multiples of thirty were counted twice; subtract 66."]],
[
[1,"What is the sum of all three-digit numbers formed using each of 2, 4, 7 once?",2886,"Each digit appears twice in every place. Multiply 2 × 13 by 111."],
[9,"An isosceles right triangle has hypotenuse 10. A square is built on each leg. What is the sum of the areas of both squares?",100,"The two areas add to the hypotenuse squared by the Pythagorean theorem."],
[8,"A bag contains four red and three blue balls. Three are drawn uniformly without replacement. How many unordered selections have a majority of blue, treating balls as distinct?",13,"Two blues and one red give 3 × 4 ways. Add one all-blue selection."],
[11,"A line passes through (2,9) and (5,3). What is four times the area of the triangle bounded by this line and the coordinate axes?",169,"The slope is −2 and intercept is 13. Twice the product of intercepts 13 and 6.5 gives four times the area."],
[12,"Four distinct whole numbers are chosen from 1 through 9. What is the largest possible sum if no two may sum to 10?",30,"Take 6, 7, 8, 9. No pair sums to ten and these are the largest available numbers."],
[3,"Find the last two digits of 3 raised to the 20th power, as an integer.",1,"The tenth power is 59049. Squaring its last two digits gives 2401. Keep the last two digits."],
[7,"Five labeled friends stand in a row. How many orders put Amy somewhere before Ben and Cal somewhere before Dee?",30,"Swap each designated pair independently. Exactly a quarter of 120 orders meet both requirements."],
[5,"Two taps together fill a tank in 12 minutes. One alone takes 20 minutes. With both running and a drain emptying a full tank in 60 minutes, how many minutes from empty to full?",15,"Per minute the taps add five sixtieths and the drain removes one. Four sixtieths per minute fills the tank in fifteen minutes."]]
];
