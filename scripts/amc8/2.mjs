export default {title:"Factors & divisibility", guide:"For 60 = 2² × 3 × 5, a divisor can use zero, one or two twos. That gives 3 × 2 × 2 = 12 divisors including 1. For a perfect square every prime needs an even exponent. For a common multiple take the larger exponent of each prime.", task:"Bells ring every 12 and 18 minutes. From 4 × 3 and 2 × 9 take 4 × 9 = 36 minutes, not 216.",
  questions(a,b,c,n) { return [
    [`Count multiples of ${a} from 1 through ${a*b+1}.`, b, `Divide the endpoint by the step and discard the remainder.`],
    [`Find the greatest common divisor of ${3*a} and ${5*a}.`, a, `Remove the shared multiplier. Three and five are coprime.`],
    [`Signals coincide now and repeat every ${2*b} and ${3*b} seconds. Seconds until the next coincidence?`, 6*b, `Multiply the shared factor by the least common multiple of two and three.`],
    [`How many positive divisors does 2^${a} have?`, a+1, `Use each exponent from zero through ${a}.`],
    [`Which smallest digit replaces ? in ${a}?1 to make a multiple of 9?`, 8-a, `The smallest possible digit sum is nine. Subtract the known digits.`],
    [`Count positive divisors of 3 × 2^${b}.`, 2*(b+1), `Choose an exponent of two including zero, then include or omit three.`],
    [`Tile a ${3*b} by ${4*b} floor using the largest identical axis-aligned squares without cutting. Area per tile?`, b*b, `The greatest common divisor is ${b}. Square it for area.`],
    [`How many integers from 1 to ${30*a} are divisible by 3 but not 5?`, 8*a, `Remove multiples of fifteen from the multiples of three.`],
    [`How many zeros end ${5*a}! (factorial)?`, a+Math.floor(a/5), `Count multiples of five and an extra five per multiple of 25. There are enough twos.`],
    [`Find the smallest perfect square divisible by ${6*a*a}.`, 36*a*a, `After removing a square factor of ${a*a}, pair the remaining primes two and three.`],
    [`How many multiples of 6 are strictly between ${6*a} and ${18*a}?`, 2*a-1, `Divide endpoints by six. Count integers strictly between them.`],
    [`Two positive integers have GCD ${a} and LCM ${12*a}. One is ${3*a}. Find the other.`, 4*a, `Their product equals GCD times LCM. Divide by the known integer.`],
    [`Find the smallest positive multiple of ${2*a} with an odd number of divisors.`, Array.from({length:20},(_,i)=>(i+1)**2).find(x=>x%(2*a)===0), `Factor pairs match except at the square root of a square. Test squares for divisibility.`],
    [`How many integers from 1 through ${30*a} share no prime factor with 30?`, 8*a, `Each block allows residues 1, 7, 11, 13, 17, 19, 23 and 29.`],
    [`How many ordered positive pairs have GCD ${a} and LCM ${30*a}?`, 8, `Divide out the GCD. Assign each of the three remaining primes entirely to one side or the other.`],
  ]; }
}
