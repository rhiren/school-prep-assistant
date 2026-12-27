export default {title:"Algebra & patterns", guide:"Undo operations in reverse order. If tripling a number then adding 5 gives 26, subtract 5 before dividing by 3. For a growing pattern draw the first term. Term ten has nine jumps from there, not ten.", task:"A row starts with 7 dots and grows by 4. Term 8 has 7 + 7 × 4 = 35 dots. Count the gaps to check.",
  questions(a,b,c,n) { return [
    [`Solve 3x + 7 = ${3*a+7} for x.`, a, `Subtract seven before dividing by three.`],
    [`Next term of arithmetic sequence ${a}, ${a+4}, ${a+8}?`, a+12, `The common difference is four. Add it once.`],
    [`Twice a number is ${4*b}. What is half that number?`, b, `Divide the given double by four.`],
    [`If x = ${a}, find x(x + 1).`, a*(a+1), `Multiply the number by its successor.`],
    [`Three consecutive integers sum to ${3*c}. Largest?`, c+1, `Divide by three for the middle, then add one.`],
    [`A pattern starts at ${a} and adds 7. Find term ${b}.`, a+7*(b-1), `Count jumps, one fewer than the term number.`],
    [`Solve 5x − ${2*a} = 3x + ${2*b} for x.`, a+b, `Collect x terms and halve the sum of constants.`],
    [`If x+y = ${3*b} and x−y = ${b}, find xy.`, 2*b*b, `Add the equations to find x. Subtract x from the sum for y, then multiply.`],
    [`A taxi charges 4 dollars plus 3 per mile. With ${3*b+6} dollars, how many whole miles are affordable?`, b, `Remove the fixed charge. Discard any fractional mile.`],
    [`A row of ${n} adjacent unit squares shares sides. Sticks needed for all edges, counting shared edges once?`, 3*n+1, `Start with four sticks. Every additional square adds three.`],
    [`If x + y = ${n} and xy = ${a*(a+1)}, find x squared plus y squared.`, a*a+(a+1)**2, `Square the sum and subtract twice the product.`],
    [`A two-digit number is ${9*a} greater than its reversal. Units digit is 1. Find the number.`, 10*(a+1)+1, `The difference is nine times the digit difference. Add one to get the tens digit.`],
    [`Rabbits and chickens have ${3*b} heads and ${8*b} legs. How many chickens?`, 2*b, `Give every head two legs. Each extra pair identifies a rabbit. Subtract rabbits from heads.`],
    [`A sequence starts 1, ${a}. Each later term sums the previous two. Find term 7.`, 5+8*a, `Terms three through six are ${1+a}, ${1+2*a}, ${2+3*a}, ${3+5*a}. Add the last two.`],
    [`In ${a} years a parent will be twice a child's age. Their ages now sum to ${6*b-2*a}. Child's age now?`, 2*b-a, `Add both age increases. The younger age then is a third of the future sum. Subtract elapsed years.`],
  ]; }
}
