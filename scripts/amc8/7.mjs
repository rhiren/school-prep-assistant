export default {title:"Counting strategies", guide:"Three starters and four mains give twelve meals by multiplication. But two people from six give 6 × 5 ÷ 2 = 15 pairs: AB and BA are the same. For restrictions count everything and subtract forbidden cases.", task:"Among five seats in a row there are ten pairs. Four pairs touch so six choices are nonadjacent.",
  questions(a,b,c,n) { return [
    [`Choose one of ${a} soups and one of ${b} breads. How many meals?`, a*b, `Each soup pairs with every bread. Multiply the counts.`],
    [`How many two-letter codes use ${b} possible letters with repetition?`, b*b, `Both positions allow all letters. Square the count.`],
    [`A race has ${b} runners without ties. How many possible ordered gold and silver results?`, b*(b-1), `Choose a winner then one fewer choices remain for silver.`],
    [`Choose two distinct cards from ${c} without regard to order. How many pairs?`, c*(c-1)/2, `Multiply consecutive counts then halve because reversing gives the same pair.`],
    [`Choose a snack from ${b} fruits or ${n} crackers, all different. How many choices?`, b+n, `The groups do not overlap. Add their sizes.`],
    [`How many three-letter codes use ${b} available letters without repetition?`, b*(b-1)*a, `Use one fewer option after each selection. Multiply the counts.`],
    [`How many diagonals does a convex ${c}-gon have?`, c*(c-3)/2, `Each vertex connects to all except itself and its neighbors. Divide by two for shared endpoints.`],
    [`How many shortest paths take ${a} east steps and two north steps?`, b*(b-1)/2, `Choose two north positions among all steps. Order within those positions does not matter.`],
    [`How many subsets of ${a} distinct objects are nonempty?`, 2**a-1, `Each object can be in or out. Remove the empty choice.`],
    [`There are ${a} red and ${b} blue distinct beads. How many unordered same-color pairs?`, (a*(a-1)+b*(b-1))/2, `Choose two within each color then add cases.`],
    [`How many three-digit numbers use digits 0 through ${a} without repeats?`, a*a*(a-1), `Zero cannot lead. The second digit can be zero but cannot repeat the first. One fewer choice remains last.`],
    [`Select three people from ${c}. How many committees with no roles?`, c*(c-1)*(c-2)/6, `Multiply three falling counts and divide by six ways to order a trio.`],
    [`Distribute ${c} identical coins into three named jars with at least one per jar. How many distributions?`, (c-1)*(c-2)/2, `Line up coins and put two dividers into distinct interior gaps.`],
    [`How many ways can two nonadjacent seats be chosen on a circle of ${c} individually labeled seats?`, c*(c-3)/2, `Subtract one adjacent pair per seat from all pairs including wraparound.`],
    [`How many subsets of size at least two can be made from ${b} distinct cards?`, 2**b-1-b, `Count all binary inclusion patterns then remove the empty set and each singleton.`],
  ]; }
}
