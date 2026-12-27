export default {title:"Rates & motion", guide:"At 12 miles per hour, a cyclist travels 3 miles in 15 minutes because a quarter hour is 1/4 hour. When people approach each other add speeds. In a chase subtract. For round trips divide total distance by total time.", task:"Take 12 miles each way at 4 and 12 mph. Times are 3 and 1 hours. Average speed is 24 ÷ 4 = 6 mph.",
  questions(a,b,c,n) { return [
    [`A bike covers ${3*b} miles in 3 hours. Miles per hour?`, b, `Divide distance by hours traveled.`],
    [`At ${4*a} km per hour, how many km in 45 minutes?`, 3*a, `Take three quarters of the hourly distance.`],
    [`A printer makes ${a} pages per minute. Seconds for ${3*a} pages?`, 180, `Divide for minutes then multiply by sixty.`],
    [`How many minutes for a car at 60 mph to cover ${7*b} miles?`, 7*b, `At sixty mph each mile takes one minute.`],
    [`Walkers travel opposite ways from one point at ${a} and ${b} mph. Separation after 2 hours in miles?`, 2*(a+b), `Add speeds because the gap grows on both sides. Then double.`],
    [`A runner gains ${a} meters per second on a leader ${a*b} meters ahead. Seconds to catch up?`, b, `Divide the lead by the relative speed.`],
    [`Two identical pumps fill a pool in ${b} hours together. Hours for one alone?`, 2*b, `One pump works at half the rate so needs twice the time.`],
    [`A tap adds ${c} liters per minute and a leak drains ${a}. Minutes to gain ${4*n} liters?`, n, `Subtract the leak rate before dividing the required volume.`],
    [`Round trip: ${2*a} mph out and ${6*a} mph back over equal distances. Average mph?`, 3*a, `Choose ${6*a} miles each way. Times are three and one hours. Divide total miles by four.`],
    [`Two trains approach at 30 and 50 mph from ${20*b} miles apart. Minutes to meet?`, 15*b, `Divide by eighty for hours then multiply by sixty.`],
    [`A boat travels downstream at ${3*b} mph and upstream at ${b} mph. Current speed in mph?`, b, `The difference counts the current twice. Halve it.`],
    [`A trip of ${6*b} miles takes an hour longer at ${2*b} mph than at a faster speed. Faster speed in mph?`, 3*b, `The slow trip takes three hours. Divide the route by two hours.`],
    [`One machine takes ${3*a} minutes per job, another takes ${6*a}. Minutes together for one job?`, 2*a, `In the longer time they finish three jobs. Divide by three.`],
    [`On a ${12*b}-meter loop two runners start together at 5 and 3 m/s in the same direction. Seconds to lap the slower twice?`, 12*b, `Gain two laps at two meters per second.`],
    [`A train passes a pole in ${a} seconds and a ${12*b}-meter bridge in ${a+b} seconds. Find train length in meters at constant speed.`, 12*a, `The extra time covers just the bridge. Divide for speed, then multiply by pole time.`],
  ]; }
}
