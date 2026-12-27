export default {title:"Arithmetic shortcuts", guide:"Count copies: 37 × 19 + 37 is twenty copies of 37, or 740. When multiplying by 99, use one hundred copies and give one back. Check the sign by estimating: the result must be below the hundredfold product.", task:"Try 32 × 125. Replace 125 by 1000 ÷ 8 and divide 32 first to get 4000.",
  questions(a,b,c,n) { return [
    [`Find 99 × ${b}.`, 99*b, `Take ${100*b} and remove one group of ${b}.`],
    [`Add ${a*25}, ${b*25} and ${c*25}.`, 75*b, `The extremes balance around ${25*b}. Triple it.`],
    [`How many quarters make ${n} dollars?`, 4*n, `Each dollar needs four quarters. Multiply by four.`],
    [`Evaluate ${8*a} × 125.`, 1000*a, `Group the first factor into eights. Each group gives 1000.`],
    [`There are ${b} packs of 18 and ${b} packs of 12 cards. Total cards?`, 30*b, `Pair packets to make groups of thirty.`],
    [`Compute ${101+a} × ${99-a}.`, 10000-(a+1)**2, `These are 100 plus and minus ${a+1}. Subtract its square from 10000.`],
    [`Sum all integers from 1 through ${2*a}.`, a*n, `Pair the ends into ${a} sums of ${n}.`],
    [`How much greater is ${b} squared than ${a} squared?`, 4*(a+1), `Multiply the sum of the bases by their difference.`],
    [`How many full boxes of 12 can be packed from ${12*n-1} pencils?`, n-1, `One pencil short of ${n} boxes means one fewer full box.`],
    [`Compute 75 × ${4*b} minus 25 × ${4*a}.`, 300*b-100*a, `Group fours with 75 and 25 to get 300 and 100 before subtracting.`],
    [`Sum the odd numbers from 1 through ${n}.`, (a+1)**2, `There are ${a+1} terms with average ${a+1}.`],
    [`Buy ${b} items at 98 cents and ${a} at 102 cents. Total cents?`, 100*(a+b)-4, `Each pair costs 200 cents. Two extra items cost 196 cents.`],
    [`Find 1 − 2 + 3 − 4 + ... + ${n}, alternating signs.`, a+1, `Each of ${a} pairs gives −1. Add the last odd number.`],
    [`Sum all positive multiples of ${a} through ${10*a}.`, 55*a, `Factor out ${a}. The remaining integers 1 through 10 sum to 55.`],
    [`A two-digit number and its reversal sum to ${11*b}. Their digits differ by ${a}. Find the larger number.`, 10*(a+1)+1, `Divide by eleven for digit sum ${b}. Add the difference and halve for the tens digit. The units digit is one.`],
  ]; }
}
