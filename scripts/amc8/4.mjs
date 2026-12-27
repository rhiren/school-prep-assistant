export default {title:"Ratios & percentages", guide:"In a 2:3 mixture there are five parts, not three. If the larger share is 18, one part is 6 and the total is 30. For percent changes label the starting amount. A second change often has a different base.", task:"A 50% rise then a 50% fall takes 80 to 120 to 60. The loss is 20 out of 80, or 25%.",
  questions(a,b,c,n) { return [
    [`Divide ${5*b} in ratio 2:3. Find the smaller share.`, 2*b, `Five parts make the total. Take two parts.`],
    [`What is 15% of ${20*a}?`, 3*a, `Add ten percent and half of ten percent.`],
    [`A ${4*b}-dollar shirt is 25% off. Sale price in dollars?`, 3*b, `Pay three quarters of the original price.`],
    [`Scale 3 cups for 8 servings to ${8*a} servings. Cups needed?`, 3*a, `Multiply both quantities by the same factor.`],
    [`Of ${5*b} tickets, ${2*b} sell. What percent remain?`, 60, `Three fifths remain. Convert to hundredths.`],
    [`After a 20% raise pay is ${6*b} dollars. Original pay in dollars?`, 5*b, `Six parts now correspond to five parts before.`],
    [`Red to blue is 3:5. There are ${2*a} more blue. Total pieces?`, 8*a, `The difference is two parts. Find the value of eight parts.`],
    [`A ${100*a}-dollar fund grows 10% then falls 10%. Dollars lost overall?`, a, `The factors multiply to 0.99. One percent is lost.`],
    [`A map uses 2 cm for 5 km. How many km does ${2*b} cm represent?`, 5*b, `Count pairs of centimeters and multiply by five.`],
    [`A class has ${a} left-handed and ${3*a} right-handed students. How many left-handed students must join for equality?`, 2*a, `Keep the right-handed count fixed. Subtract the smaller group.`],
    [`A:B = 2:3 and B:C = 2:5. If C is ${15*a}, find A.`, 4*a, `Match the middle quantities for ratio 4:6:15.`],
    [`A ${10*b}-liter mixture is 30% juice. How many liters of water bring it to 20%?`, 5*b, `Divide the unchanged juice volume by 0.2. Subtract the original volume.`],
    [`A square's side grows by ${10*a}%. By what percent does its area increase?`, (10+a)**2-100, `Start with side ten. Square the new side and subtract the original area of 100.`],
    [`A group is 60% girls. After ${a} boys join it is 50% girls. Original size?`, 5*a, `The gap was twenty percent of the original group. The new boys close this gap.`],
    [`A shop marks up cost by 50% then discounts by 20%. Profit is ${2*b} dollars. Cost in dollars?`, 10*b, `The combined multiplier is 1.2 so profit is one fifth of cost.`],
  ]; }
}
