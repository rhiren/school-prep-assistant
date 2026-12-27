export default {title:"Spatial reasoning", guide:"On a painted 5 by 5 by 5 cube, corners touch three faces. Noncorner edges touch two. Face interiors touch one. The hidden core has side three because one layer disappears from each end. Sort first to avoid double counting.", task:"Check: 8 corners + 12 × 3 edge cubes + 6 × 9 face cubes + 27 hidden cubes = 125.",
  questions(a,b,c,n) { return [
    [`How many unit cubes fill a box ${a} by 2 by 3?`, 6*a, `Count six cubes per layer along the first dimension.`],
    [`A cube edge is ${a}. Find total surface area.`, 6*a*a, `Each of six square faces has the same area.`],
    [`A cube has edge ${b}. Sum of all edge lengths?`, 12*b, `There are four edges in each of three directions.`],
    [`A stack has ${a} layers of ${b} by ${b} unit cubes. Total cubes?`, a*b*b, `Count one square layer and multiply by the layer count.`],
    [`A box volume is ${12*b}. Base sides are 3 and 4. Height?`, b, `Divide volume by the base area of twelve.`],
    [`A solid cube of side ${b} made of unit cubes is painted outside. How many unit cubes have no paint?`, a**3, `Strip a layer from both ends of every dimension. Cube the remaining side.`],
    [`A solid cube of edge ${b} made of unit blocks is painted outside. How many blocks have exactly one painted face?`, 6*a*a, `Remove the border of each face before counting its central square. There are six faces.`],
    [`A solid ${c} by ${c} by ${c} unit cube array is painted outside. How many blocks have exactly two painted faces?`, 12*b, `Count noncorner cubes on each of twelve edges.`],
    [`Glue ${a} unit cubes end to end in a straight line. Exposed surface area?`, 4*a+2, `Four long strips and two square ends are visible.`],
    [`A cube has volume ${a**3}. If every edge doubles how much volume is added?`, 7*a**3, `Doubling three lengths multiplies volume by eight. Subtract the original.`],
    [`A cube of edge ${b} is sliced into unit cubes. By how much does total surface area increase?`, 6*b*b*(b-1), `Each unit cube contributes six. Subtract the original six large faces.`],
    [`An open box is made by cutting unit squares from each corner of a ${b} by ${c} sheet and folding up the edges. Volume?`, a*b, `Both base dimensions shrink by two and height is one.`],
    [`A solid block ${a} by ${b} by ${c} of unit cubes is painted outside. How many unit cubes have paint?`, a*b*c-(a-2)*a*b, `Subtract the inner block, reducing each dimension by two.`],
    [`Two perpendicular one-cube-wide straight tunnels cross at the center of a solid ${n} by ${n} by ${n} unit cube array, each spanning opposite faces. Cubes left?`, n**3-2*n+1, `Remove two full rows but restore the shared center once.`],
    [`A staircase has ${a} columns of unit cubes of heights 1 through ${a} in order, one cube deep. Total surface area including base?`, a*(a+1)+4*a, `Front and back give twice a triangular number. Top and bottom each give ${a}. Ends and risers together give ${2*a}.`],
  ]; }
}
