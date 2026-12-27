export default {title:"Probability", guide:"Two fair dice have 36 equally likely ordered outcomes. A sum of 4 occurs as (1,3), (2,2), (3,1), so its chance is 3/36. Sums themselves are not equally likely. Without replacement shrink the total before the second draw.", task:"With 3 blue and 2 red chips the chance of two blue is 3/5 × 2/4 = 3/10. For at least one red subtract from 1.",
  questions(a,b,c,n) { return [
    [`A fair spinner has ${10*a} equal sectors, ${a} gold. Percent chance of gold?`, 10, `Divide favorable sectors by all sectors and multiply by 100.`],
    [`A card numbered 1 through ${2*a} is drawn uniformly. How many possible even results?`, a, `Exactly one in each consecutive pair is even.`],
    [`A bag has ${a} red and ${3*a} green balls. What percent are green?`, 75, `Three of every four balls are green.`],
    [`A fair coin is tossed ${a} times. How many equally likely ordered sequences?`, 2**a, `Each independent toss doubles the list of possible sequences.`],
    [`From 1 through ${5*b} how many possible draws are NOT multiples of 5?`, 4*b, `Each block of five has four favorable draws.`],
    [`Two independent fair dice numbered 1 through ${b} are rolled. How many ordered outcomes sum to ${b+1}?`, b, `Every possible first number has exactly one valid partner.`],
    [`A bag has ${a} red and ${b} black numbered tokens, all distinct. How many ordered draws of two without replacement give red twice?`, a*(a-1), `Count red choices first and one fewer red for the next.`],
    [`A game wins with probability 1/${b} per round. In ${8*b} rounds what is the expected number of wins?`, 8, `Multiply the number of rounds by the chance per round.`],
    [`Spin a fair wheel numbered 1 to ${b} twice independently. How many ordered pairs include at least one 1?`, 2*b-1, `Count either position containing one, subtracting double one once.`],
    [`Among ${a} independent fair coin flips how many ordered sequences have exactly two heads?`, a*(a-1)/2, `Choose two head positions. All others are tails.`],
    [`A random integer from 1 through ${6*a} is known to be even. How many remaining outcomes are multiples of three?`, a, `An even multiple of three must be divisible by six.`],
    [`Two independent spins each give 1 through ${c} uniformly. How many ordered outcomes have first strictly larger?`, c*(c-1)/2, `Discard ties and halve by symmetry between greater and less.`],
    [`A player wins 8 points with probability 1/4 and loses 2 otherwise. Expected net points over ${2*a} games?`, a, `Over four games expect one win and three losses, net two. Scale to the game count.`],
    [`A fair coin is tossed ${b} times. How many sequences contain both heads and tails with all heads before all tails?`, b-1, `Choose one interior gap for the shift from heads to tails.`],
    [`Two fair dice numbered 1 to ${2*a} are rolled independently. How many ordered outcomes give an even product?`, 3*a*a, `Only two odds give an odd product. Subtract the square of the odd count from all outcomes.`],
  ]; }
}
