// Independent expected values for each strategy family, in lesson order.
const count = (n:number, f:(v:number)=>boolean)=>Array.from({length:n},(_,i)=>i+1).filter(f).length;
const pair = (n:number)=>n*(n-1)/2;
const sum = (n:number)=>pair(n+1);
const digits = Array.from({length:10},(_,i)=>i);
const candidates = digits.flatMap(a=>digits.map(b=>5002+100*a+10*b));
const divisors = (n:number,accept:(d:number)=>boolean)=>count(n,d=>n%d===0&&accept(d));
const paths = (x:number,y:number,allowed:(x:number,y:number)=>boolean):number =>
  x<0 || y<0 || !allowed(x,y) ? 0 : x+y===0 ? 1 : paths(x-1,y,allowed)+paths(x,y-1,allowed);

export const extensionKeys:Record<string,number[][]>={
  Advanced:[
    [digits.find(x=>(470+x)%9===0)!,15*7,digits.filter(x=>(3204+x*10)%12===0).length,
      Math.max(...candidates.filter(x=>x%11===0&&Math.floor(x/100)%10!==Math.floor(x/10)%10)),
      count(4320,x=>x%36===0&&String(x).split("").sort().join("")==="0234")],
    [2+3+7,10**2,6**3/108, count(5,x=>x**6<150),Math.sqrt(3600)],
    [divisors(45,()=>true),divisors(48,x=>x%2===0),divisors(180,x=>x%6===0),
      2**2*3**2,divisors(900,x=>!Number.isInteger(Math.sqrt(x))&&x%5!==0)],
    [98*99%10,25%7,Number((3n**101n+2n**102n)%10n),count(99,x=>x%4===1&&x%3===2),50*51*101/6%5],
    [8*7,4,16+3,50,24-2*12]
  ],
  Notebook:[
    [8*(50-47),202*10,51**2-50**2,11*sum(9),String(999*997).split("").reduce((s,d)=>s+Number(d),0)],
    [divisors(28,x=>x<28),225/75,77/7,divisors(90,x=>x%6===3),count(200,x=>x>=50&&divisors(x,()=>true)===3)],
    [72+2,4*3+2,Number(17n**34n%10n),5,(2**16-2)%7],
    [8*100/50,55*4/11,90/1.25,20*100/80,30-24],
    [360/15,35*60/42,5*58,10*60/4,24],
    [39/3,3+11*2,(46/2-5)/2,10**2-4**2,3+19*5],
    [3*5,pair(4),2*6,pair(5),2*3*3],
    [3,100-25,3*2*100/20,2*(6-2),3],
    [Math.sqrt(81),54/2,125-53,Math.hypot(5,12),8**2/2],
    [3,Math.sqrt(150/6)**3,8*6*4/8,4**3,4*(2+3+4)],
    [15+4,7,1+(19-5)/2,15+12/6,(8-2)*(10-3)],
    [1,12+1,69-68,20/2+1,6/2+1]
  ],
  Challenge:[
    [40-17+1,9*14/6,(8+16)/2,7*(19-7),3,50*36/24,60/12,4*10,6,6**3,5*3,8+7+6+6,48/4,2,80*.75,
      48-20-2,6*5,6**6/72,(10*8-5*2)/2,5*6*7-2,3,2*4+12,6*25-6+12*4,37-2*17,
      paths(4,4,(x,y)=>x>=y && !(y===0&&x>2) && !(y>0&&x<2))],
    [72+15,2*(18-3),14,6*5,36*20/12,52*.75,15,3*6,2*6,2*2*3,4*4-3*3,(120+18)/2,14+23+32+41+50,13,-6,
      count(100,x=>x%4===x%6),42+43,6*(9+7),5*3, (6*17-12*2)/2,2*pair(3),4,8*3,1+2*6,
      paths(5,5,(x,y)=>!(x===2&&y===2)&&!(x===4&&y===3))]
  ]
};
export function solutions(a:number) {
  const b=a+2,c=a+4,n=2*a+1;
  return [
    [100*b-b,25*(a+b+c),n*100/25,125*8*a,18*b+12*b,(101+a)*(99-a),sum(2*a),b*b-a*a,Math.floor((12*n-1)/12),75*4*b-25*4*a,sum(n)-2*sum(a),98*b+102*a,n-a,a*sum(10),11*b-(10+a+1)],
    [Math.floor((a*b+1)/a),a,6*b,count(2**a,x=>2**a%x===0),8-a,count(3*2**b,x=>3*2**b%x===0),b*b,count(30*a,x=>x%3===0&&x%5!==0),a+Number(a>=5),36*a*a,3*a-a-1,12*a*a/(3*a),Array.from({length:16},(_,i)=>(i+1)**2).find(x=>x%(2*a)===0),count(30*a,x=>!!(x%2&&x%3&&x%5)),8],
    [(8*b+a)%8,(21+b)%7||7,10-a,(4*b-3)%b,(10*b+a)**2%10,2**(18+a)%10,(3*a+2)%11,((10*b+2)*(10*a+3))%5,count(9*b+5,x=>x%9===4),72+a-2,sum(14*a+3)%7,(sum(4*b)-sum(3*b))%b,Array.from({length:56},(_,i)=>i+1).find(x=>x%7===a-2&&x%8===a-1),count(10*b,x=>x*x%10===6),a],
    [5*b*2/5,20*a*15/100,4*b*.75,8*a*3/8,100-40,6*b*5/6,2*a*8/2,100*a-99*a,2*b*5/2,3*a-a,15*a*2*2/15,10*b*3/2-10*b,20*a+a*a,5*a,10*b],
    [3*b/3,4*a*45/60,3*a*60/a,7*b,2*a+2*b,a*b/a,b*2,4*n/(c-a),12*a/4,20*b*60/80,(3*b-b)/2,6*b/2,6*a/3,24*b/2,12*b*a/b],
    [a,a+12,b,a*a+a,c+1,a+7*b-7,a+b,b*2*b,Math.floor((3*b+2)/3),4+3*(n-1),n*n-2*a*(a+1),11+10*a,(12*b-8*b)/2,5+8*a,(6*b-2*a-a)/3],
    [a*b,b*b,2*pair(b),pair(c),b+n,b*(b-1)*(b-2),pair(c)-c,pair(a+2),2**a-1,pair(a+b)-a*b,a*a*(a-1),pair(c)*(c-2)/3,pair(c-1),pair(c)-c,2**b-b-1],
    [10,a,75,2**a,5*b-b,b,2*pair(a),8,b*b-(b-1)**2,pair(a),a,pair(c),2*a*(8/4-6/4),b-1,(2*a)**2-a*a],
    [2*a+2*c,a*b,4*b,180-70-5*a,a*a,Math.hypot(3*a,4*a),4*a+4,(c-2)*180,(a+c)*b/2,(2*a)**2/2,4*a*9/4,6*a*4*a/2,b*b,(3*b+4*b-5*b)/2,(2*a)**2-2*a*a],
    [6*a,6*a*a,12*b,a*b*b,b,(b-2)**3,b**3-a**3-12*a-8,12*(c-2),6*a-2*(a-1),(2*a)**3-a**3,6*b**3-6*b*b,a*b,a*b*(c-a+2),n**3-n-(n-1),2*sum(a)+4*a],
    [(a+b+c)/3,a,4*b-a,-b,75,(3*a+2-2)/3,5*b-4*a,3*a+1-2*a,5*a,(a+1)*13-a*12,(8*a+28*a)/(3*a),2*a+2,4*a-a,20*b-18*(b-1),(b*b-a*a)/2],
    [a+1,a+b+1,3*(b-1),n,Math.ceil((3*a+1)/3),2*a+1,Math.ceil(n/2),3*b-1,b-1,Math.ceil((5*a+3)/5),a+1,a+2*(a-1),a+1,Math.floor(n/2),a+b+c-a+2],
  ];
}
export const closingKeys = [
  [1+4+3,12,552*180/184,50,3,33%10,6+3,70+60-72],
  [(135-85)/5,40-18,6*9,12*15/4,4,24/2,3**2,3*12/2],
  [45*100/75,22,18/2,8**2+12**2,5+6+7+8,3*2,216-56,count(1000,n=>(n%6===0)!==(n%10===0))],
  [247+274+427+472+724+742,10**2,12+1,13**2,6+7+8+9,3**20%100,120/4,60/4],
];
