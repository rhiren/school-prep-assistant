export default {title:"Cycles & remainders", guide:"For a repeating red, gold, blue signal, flash 20 follows six complete cycles. Remainder 2 means gold. A zero remainder means the last color, not the first. For units digits only keep the last digit after each multiplication.", task:"Powers of 3 end in 3, 9, 7, 1. Exponent 18 leaves 2 on division by four so the units digit is 9.",
  questions(a,b,c,n) { return [
    [`Find the remainder when ${8*b+a} is divided by 8.`, a%8, `Remove whole groups of eight until fewer than eight remain.`],
    [`Monday is day 1. Find the weekday number (Monday 1 through Sunday 7) for day ${21+b}.`, (b-1)%7+1, `Subtract one before reducing modulo seven and add one back.`],
    [`How much must be added to ${10*b+a} to reach the next multiple of 10?`, 10-a, `Subtract the units digit from ten.`],
    [`A dial has ${b} positions numbered 0 through ${b-1}. Advance ${4*b-3} steps from 0. Final label?`, b-3, `Remove three complete laps. The remaining steps give the label.`],
    [`Last digit of ${10*b+a} squared?`, a*a%10, `Square only the units digit and keep its last digit.`],
    [`What is the units digit of 2^${18+a}?`, [6,2,4,8][(18+a)%4], `Powers of two end in 2, 4, 8, 6. Position ${((17+a)%4)+1} in the cycle gives the digit.`],
    [`If x leaves remainder ${a} modulo 11, what remainder does 3x + 2 leave modulo 11?`, (3*a+2)%11, `Replace x with ${a}, then remove multiples of eleven.`],
    [`What remainder does ${10*b+2} × ${10*a+3} leave on division by 5?`, 1, `Multiply residues two and three and remove five.`],
    [`Count integers from 1 to ${9*b+5} leaving remainder 4 modulo 9.`, b+1, `Each full block contributes once, and so does the final partial block.`],
    [`Find the least integer above 9 leaving remainder ${a-2} on division by both 8 and 9.`, 70+a, `Subtract the remainder. What remains must be a positive multiple of 72.`],
    [`Find the remainder of 1 + 2 + ... + ${14*a+3} modulo 7.`, 6, `Whole blocks sum to multiples of seven. Add residues one, two and three.`],
    [`Add ${b} consecutive integers starting at ${3*b+1}. Find the sum modulo ${b}.`, b*(b+1)/2%b, `Sum the residues one through ${b} by pairing the ends and reduce again.`],
    [`Find the smallest positive integer leaving remainder ${a-2} modulo 7 and ${a-1} modulo 8.`, 47+a, `Add sevens to the first remainder. Each seven decreases the residue modulo eight by one. Seven additions work.`],
    [`How many integers from 1 through ${10*b} have a square ending in 6?`, 2*b, `Only four and six square to a number ending in six. Count two per decade.`],
    [`Find the remainder of 10^${n} + 10^${2*a} + ${a} on division by 11.`, a, `Ten behaves like minus one modulo eleven. The consecutive powers cancel.`],
  ]; }
}
