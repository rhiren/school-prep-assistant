import { writeFileSync } from 'node:fs';

const header = (title, description, width, height) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc"><title id="title">${title}</title><desc id="desc">${description}</desc><rect width="100%" height="100%" fill="white"/><g font-family="Arial, sans-serif" font-size="16" fill="#263b40">`;
const dir='public/content/math/course3/images';
let svg=header('Constant rate or changing rate?', 'Equal input steps give equal rises on the line, but different rises on the curve.',640,340);
for(const [offset,label,fn,color] of [[0,'y = 3x + 1',x=>3*x+1,'#086878'],[320,'y = x^2 + 1',x=>x*x+1,'#a32959']]) {
  const X=x=>offset+48+x*70, Y=y=>270-y*20;
  svg+=`<text x="${offset+160}" y="28" text-anchor="middle" font-weight="bold">${label}</text>`;
  for(let y=0;y<=10;y+=2) svg+=`<path d="M${X(0)} ${Y(y)}H${X(3)}" stroke="#e1e8e9"/><text x="${X(0)-10}" y="${Y(y)+5}" text-anchor="end">${y}</text>`;
  for(let x=0;x<=3;x++) svg+=`<path d="M${X(x)} ${Y(0)}V${Y(10)}" stroke="#e1e8e9"/><text x="${X(x)}" y="292" text-anchor="middle">${x}</text>`;
  svg+=`<path d="M${X(0)} ${Y(10)}V${Y(0)}H${X(3)+12}" fill="none" stroke="#263b40"/><text x="${X(3)+20}" y="275">x</text><text x="${X(0)-5}" y="55">y</text>`;
  const pts=Array.from({length:61},(_,i)=>`${X(i/20)},${Y(fn(i/20))}`).join(' ');
  svg+=`<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="3"/>`;
  for(let x=0;x<=3;x++) svg+=`<circle cx="${X(x)}" cy="${Y(fn(x))}" r="4" fill="${color}"/>`;
  svg+=`<text x="${offset+160}" y="325" text-anchor="middle">Rises: ${offset===0?'3, 3, 3':'1, 3, 5'}</text>`;
}
writeFileSync(`${dir}/linear-versus-nonlinear.svg`,svg+'</g></svg>\n');

svg=header('Construct y = 3x + 2','A line through (2, 8) and (4, 14) has rise 6, run 2, and y-intercept 2.',560,430);
const X=x=>80+x*70,Y=y=>365-y*17;
svg+='<text x="280" y="28" text-anchor="middle" font-weight="bold">Rise / run = 6 / 2 = 3</text>';
for(let y=0;y<=18;y+=2) svg+=`<path d="M80 ${Y(y)}H430" stroke="#e1e8e9"/><text x="65" y="${Y(y)+5}" text-anchor="end">${y}</text>`;
for(let x=0;x<=5;x++) svg+=`<path d="M${X(x)} 59V365" stroke="#e1e8e9"/><text x="${X(x)}" y="388" text-anchor="middle">${x}</text>`;
svg+='<path d="M80 55V365H445" fill="none" stroke="#263b40"/><text x="454" y="370">x</text><text x="65" y="50">y</text>';
svg+=`<path d="M${X(0)} ${Y(2)}L${X(5)} ${Y(17)}" stroke="#086878" stroke-width="3"/><path d="M${X(2)} ${Y(8)}H${X(4)}V${Y(14)}" stroke="#a32959" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`;
svg+=`<text x="${X(3)}" y="${Y(8)+25}" text-anchor="middle">run 2</text><text x="${X(4)+15}" y="${Y(11)+5}">rise 6</text>`;
for(const [x,y] of [[0,2],[2,8],[4,14]]) svg+=`<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="#086878"/><text x="${X(x)+10}" y="${Y(y)-14}" font-weight="bold">(${x}, ${y})</text>`;
svg+='<text x="280" y="418" text-anchor="middle">8 = 3(2) + b, so b = 2</text>';
writeFileSync(`${dir}/construct-linear-rule.svg`,svg+'</g></svg>\n');

for(const [name,title,description,m,b,xmax,xlabel,ylabel] of [
  ['rate-initial-value','C = 3v + 12','A rate of 3 dollars per visit and an initial charge of 12 dollars.',3,12,4,'Visits','Dollars'],
  ['linear-context-domain','V = 24 - 3t','Only times zero through eight minutes describe the draining tank.',-3,24,8,'Minutes','Liters'],
]) {
  const X=x=>85+x*360/xmax,Y=y=>335-y*10;
  let drawing=header(title,description,560,420);
  drawing+=`<text x="280" y="28" text-anchor="middle" font-weight="bold">${title}</text><text x="20" y="60">${ylabel}</text>`;
  for(let y=0;y<=24;y+=6)drawing+=`<path d="M85 ${Y(y)}H445" stroke="#e1e8e9"/><text x="70" y="${Y(y)+5}" text-anchor="end">${y}</text>`;
  for(let x=0;x<=xmax;x+=xmax/4)drawing+=`<path d="M${X(x)} 95V335" stroke="#e1e8e9"/><text x="${X(x)}" y="360" text-anchor="middle">${x}</text>`;
  drawing+='<path d="M85 85V335H455" fill="none" stroke="#263b40"/>';
  const discrete=name==='rate-initial-value';
  drawing+=`<path d="M${X(0)} ${Y(b)}L${X(xmax)} ${Y(m*xmax+b)}" stroke="#086878" stroke-width="3"${discrete?' stroke-dasharray="5 5"':''}/><text x="280" y="390" text-anchor="middle">${xlabel}</text>`;
  for(const x of discrete?[0,1,2,3,4]:[0,xmax/2,xmax])drawing+=`<circle cx="${X(x)}" cy="${Y(m*x+b)}" r="5" fill="#a32959"/>`;
  if(discrete)drawing+='<text x="280" y="413" text-anchor="middle">Whole-number visits; dashed guide shows the rate</text>';
  writeFileSync(`${dir}/${name}.svg`,drawing+'</g></svg>\n');
}
