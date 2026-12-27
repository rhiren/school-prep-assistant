export default {title:"Logic & constraints", guide:"If a move flips two lights, the number lit changes by two, zero or minus two. Its parity stays fixed. For guarantees build the largest possible failure first. One more item than that forces success.", task:"With four sock colors, four draws can all differ. The fifth forces a matching pair. This proves both that five works and four is insufficient.",
  questions(a,b,c,n) { return [
    [`Socks come in ${a} colors with many of each. Blind draws needed to guarantee two of one color?`, a+1, `One per color can fail. One more forces a repeat.`],
    [`A queue has ${a} people ahead of Mia and ${b} behind. Total people?`, a+b+1, `Include Mia as well as both groups.`],
    [`A fence has ${b} equally spaced posts in a straight line, 3 meters apart. Length between end posts in meters?`, 3*(b-1), `There is one fewer gap than posts. Multiply gaps by three.`],
    [`Smallest odd integer larger than ${2*a}?`, n, `The given integer is even. Its immediate successor is odd.`],
    [`Split ${3*a+1} objects among three bins. Smallest possible largest bin count?`, a+1, `Even sharing leaves one extra object for a single bin.`],
    [`A drawer has ${a} colors of marbles, many of each. Draws needed to guarantee three of one color?`, n, `Two of every color can avoid a triple. Draw one more.`],
    [`In a row of ${n} positions at most how many can be marked without marking neighbors?`, a+1, `Mark alternate positions starting at the first. Each pair allows at most one plus the end.`],
    [`How many cuts across one rope, one strand at a time, produce ${3*b} pieces?`, 3*b-1, `Each cut increases the piece count by one.`],
    [`There are ${b} teams in a single-elimination tournament. Games until one winner remains?`, b-1, `Each game eliminates one team. Only the champion avoids elimination.`],
    [`Each move adds 3 or 5 starting at zero. Fewest moves to reach ${5*a+3}?`, a+1, `Use ${a} fives and one three. Fewer moves cannot reach the target.`],
    [`How many distinct integers from 1 through ${2*a} guarantee two that sum to ${n}?`, a+1, `Pair smallest and largest then continue inward. One more than the number of pairs forces a match.`],
    [`A row has ${a} red flags separated by at least two blue flags each time. Fewest flags total?`, 3*a-2, `Put two blues in each gap between successive reds. No end flags are needed.`],
    [`Choose distinct integers from 1 to ${3*a}. How many guarantee two whose difference is divisible by ${a}?`, a+1, `Group by remainder. One per group can fail but one more forces equal remainders.`],
    [`In a circle of ${n} chairs what is the greatest number of occupied chairs with no two occupants adjacent?`, a, `Each occupied chair needs a different empty successor. Alternate and leave the extra chair empty.`],
    [`A box contains ${a} red, ${b} green and ${c} blue counters. Blind draws to guarantee at least two of each color?`, b+c+2, `The longest failure takes every counter of both larger colors and one of the smallest. Add one draw.`],
  ]; }
}
