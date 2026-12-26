const fs=require('node:fs'), assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/model.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
new Function(js)
assert.equal(html.split('v6 西翼体块统合与霍夫堡温室版').length,3)
const core=js.slice(js.indexOf('const {sin:'),js.indexOf('let buffers='))
new Function('assert',core+';\n('+audit.toString()+')()')(assert)
function audit(){
 const island=globalThis.island={checked:false}
 let boxes=[],arches=[],stacks=[],roofs=[],rods=[],cyls=[],record=false,seen=new Set(),runs=0
 function wrap(fn,out){return (...a)=>{if(record)out.push(a);return fn(...a)}}
 box=wrap(box,boxes);arch=wrap(arch,arches);stack=wrap(stack,stacks)
 roof=wrap(roof,roofs);rod=wrap(rod,rods);cyl=wrap(cyl,cyls)
 globalThis.upload=()=>{
 for(const a of [faces,lines,shell])assert(a.every(Number.isFinite)&&a.length%6===0)
 assert.equal(!!channelStart,section&&(!only||!focus||focus===4))
 if(!only&&!focus&&island.checked){
 seen.clear()
 let dup=0,examples=[]
 for(let i=0;i<faces.length;i+=18){
 let pts=[0,6,12].map(k=>faces.slice(i+k,i+k+3).map(x=>Math.round(x*1e5)).join(',')).sort().join('|')
 if(seen.has(pts)){dup++;if(examples.length<30)examples.push(pts)}
 seen.add(pts)}
 console.log({section,triangles:faces.length/18,dup,examples});assert.equal(dup,0)
 }
 }
 const counts=new Map(), totals=[0,0]
 let gap=Infinity,closest
 // Lower bound on clearance to the infinite axis via triangle projection.
 const axis=unit([31,26.55,-14.3]),side=unit([14.3,0,31]),up=cross(axis,side)
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
 function measure(q){
  let P=q.map(a=>{let d=sub(a,[-15,11.35,19.2]);return [dot(d,side),dot(d,up)]})
  let signs=[],r=Infinity
  P.forEach((u,i)=>{
   let v=P[(i+1)%3],e=sub(v,u),t=Math.min(1,Math.max(0,-dot(u,e)/(dot(e,e)||1)))
   signs.push(u[0]*v[1]-u[1]*v[0])
   r=Math.min(r,H(u[0]+t*e[0],u[1]+t*e[1]))})
  if(signs.every(x=>x>0)||signs.every(x=>x<0))r=0
  let along=q.map(a=>dot(sub(a,[-15,11.35,19.2]),axis))
  r=H(r,Math.max(0,-Math.max(...along),Math.min(...along)-H(31,26.55,14.3)))
  r=Math.max(r,-15-Math.max(...q.map(v=>v[0])),11.35-Math.max(...q.map(v=>v[1])))
  if(r<gap){gap=r;closest=q}
 }
 const zones=new Set(),emit=vertex
 vertex=(arr,q,c,f)=>{if(record&&zone!==4&&arr===faces&&faces.length%18===12){
 let tri=[faces.slice(-12,-9),faces.slice(-6,-3),[q[0],q[1]+lift,q[2]]]
 measure(tri)}
 zones.add(zone);emit(arr,q,c,f)}
 for(section of [false,true])for(island.checked of [false,true])for(only of [false,true])for(focus=0;focus<=5;focus++){
 zones.clear();record=!runs++;build()
 const expected=[0,1,2,3,4,5].filter(z=>z===0?island.checked:!(section&&z===5)&&(!only||!focus||focus===z))
 assert.deepEqual([...zones].sort(),expected)
 if(!island.checked&&only&&focus)totals[+section]+=faces.length
 const key=[section,island.checked].join()
 if(!focus&&!only)counts.set(key,faces.length)
 if(!focus||!only)assert.equal(faces.length,counts.get(key))
 else assert(faces.length<counts.get(key))
 }
 for(const cut of [false,true])assert.equal(totals[+cut],counts.get([cut,false].join()))
 const near=(a,b)=>Math.abs(a-b)<1e-6
 const inside=([x,z,w,d,y,h,c,t=0],X,Z,Y,e=0)=>Math.abs((X-x)*C(t)-(Z-z)*S(t))<=w/2+e&&Math.abs((X-x)*S(t)+(Z-z)*C(t))<=d/2+e&&Y>=y-e&&Y<=y+h+e
 let windows=0
 for(const [x,z,t,w,y,h,c,depth] of arches){
 if(depth)continue
 windows++
 for(const k of [.1,.85]){
 let X=x-.09*S(t),Z=z-.09*C(t),Y=y+k*h
 assert(boxes.some(b=>(Math.max(b[2],b[3])>=w&&Math.min(b[2],b[3])>=.3)&&inside(b,X,Z,Y,.001))||
 cyls.some(([a,b,r,u,v,s,n=20])=>Y>=u&&Y<=u+v&&H(X-a,Z-b)<=r+.001&&H(X-a,Z-b)>=r*C(p/n)-.15),JSON.stringify({x,z,y,Y}))
 }}
 const roofAt=(X,Z,Y)=>roofs.some(([x,z,w,d,y,h])=>{
 let t=(Y-y)/(.79*h)
 return t>=0&&t<=1&&[ [X-x,w],[Z-z,d] ].every(([a,l])=>2*Math.abs(a)<=l+.5-t*(.29*l+.5))})
 for(const [x,z,y] of stacks)assert(roofAt(x,z,y),[x,z,y].join())
 const dormers=boxes.filter(b=>b[2]===1.54&&b[3]===1.3)
 for(const [x,z,,,y] of dormers)assert(roofAt(x,z,y))
 const flights=[boxes.filter(b=>b[2]===1.55&&b[3]===.32),boxes.filter(b=>b[2]===.28&&b[3]===1.04)]
 for(let j=0;j<5;j++)flights.push(boxes.filter(b=>b[2]===1&&b[3]===.27&&near(b[0],16.05+j*1.06)))
 for(const [j,f] of flights.entries()){
 assert.equal(f.length,j?14:12)
 for(const [i,[x,z,w,d,y,h]] of f.entries()){
 if(i)assert(inside(f[i-1],x,z,y,Math.max(h,j===1?w/2:d/2)+.0001))
 if(j===1)for(const [a,b,r] of rods){
 if((r===1.13||r===1.4)&&a[1]>=35)assert(Math.hypot(Math.max(0,Math.abs(a[0]-x)-w/2),Math.max(0,Math.abs(a[2]-z)-d/2))>r)
 }
 if(j>=2)assert(H(x-23,z+4)>7.6)
 if(!j)assert(z+d/2<26.62&&z-d/2>21.53)
 }
 const low=j?f[0]:f.at(-1),high=j?f.at(-1):f[0]
 assert(near(low[4],j===0?4.6:j===1?33.7:20.2+(j-2)*2.7))
 assert(near(high[4]+(j<2?2:1)*high[5],j===0?6.89:j===1?36.66:22.9+(j-2)*2.7))
 }
 const supports=rods.filter(([a,b,r])=>r===.22&&near(b[1],20.2))
 assert.equal(supports.length,2)
 for(const [a,b] of supports)assert(boxes.some(q=>inside(q,b[0],b[2],b[1],.001)))
 assert(rods.some(([a,b,r])=>r===1.01&&a[0]===-15&&b[0]===16))
 assert.equal(runs,48)
 const bellows=rods.filter(([a,b,r])=>r===1.37&&a[0]<0)
 assert.equal(bellows.length,8)
 assert(gap>1.37,JSON.stringify(closest))
 const fits=(b,X,Z,Y)=>inside(b,X,Z,Y,1e-5)
 const find=(x,z,w,d)=>{let b=boxes.find(b=>[x,z,w,d].every((v,i)=>near(b[i],v)));assert(b,[x,z,w,d].join());return b}
 const shoulder=find(-15,17.65,5,7.3),cap=find(-15,17.65,5.16,7.48)
 const receiver=find(-15,19.2,4,4),landing=find(-13.82,21.63,1.55,.54)
 function bearing(top,base){
  let [x,z,w,d,y]=top
  assert(near(base[4]+base[5],y))
  for(let i of [-1,1])for(let j of [-1,1])assert(fits(base,x+i*w/2,z+j*d/2,y))}
 bearing(find(-15,19.2,4.36,4.36),cap)
 bearing(receiver,cap)
 bearing(receiver,shoulder)
 bearing(landing,boxes.find(b=>b[0]===-13.82&&b[4]===4.3))
 const stair=flights[0],foot=stair.at(-1)
 bearing(foot,find(-20,24.94,15.45,4.12))
 assert(near(stair[0][1]-.16,landing[1]+.27))
 const beams=rods.filter(([a,b,r])=>near(r,.12)&&near(b[2],21.86))
 assert.equal(beams.length,2)
 for(let [a,b,r] of beams)for(let [x,z,w,d,y,h] of stair){
  let dy=a[1]+(b[1]-a[1])*(z-a[2])/(b[2]-a[2])-y
  assert(Math.abs(a[0]-x)<w/2&&dy>=-r&&dy<=h)}
 // Window envelopes include reveals. Allow standing room above each tread.
 const intersects=(a,b)=>[0,2,4].every(i=>a[i]<b[i+1]&&a[i+1]>b[i])
 const access=[[-17.18,-12.82,17.02,21.38,6.6,9.75],[-14.6,-13.04,21.36,21.9,4.6,9.84],
 ...stair.map(([x,z,w,d,y,h])=>[x-w/2,x+w/2,z-d/2,z+d/2,y,y+h+2.1])]
 for(let [x,z,t,w,y,h,,depth] of arches)if(!depth){
  let a=Math.abs(C(t))*w/2+.18,b=Math.abs(S(t))*w/2+.18
  assert(!access.some(v=>intersects(v,[x-a,x+a,z-b,z+b,y-.16,y+h+.11])),[x,z,y].join())}
 const piers=boxes.filter(b=>b[2]===.43&&b[3]===.45||b[0]===-28.2&&b[2]===.42||b[0]===-27.55&&b[2]===.32||b[1]===21.32&&b[2]===.41)
 for(let pier of piers){
  let [x,z,w,d,y,h]=pier
  for(let k of [.05,.95])assert(boxes.some(b=>b!==pier&&Math.max(b[2],b[3])>2&&inside(b,x,z,y+k*h,.13)),[x,z,y].join())}
 const strips=cyls.filter(([x,z,r,y,h,c,s,n])=>r===.2&&n===6&&x<-28&&h>=5)
 for(let [x,z,r,y,h] of strips)assert(cyls.some(([a,b,R,u,v,c])=>c===D&&near(H(x-a,z-b),R)&&near(v,h)))
 assert(strips.length>=20)
 const flues=boxes.filter(b=>b[6]===0x603e3b)
 assert.equal(flues.length,2)
 for(let [x,z,w,d,y] of flues)for(let i of [-1,1])for(let j of [-1,1])assert(roofAt(x+i*w/2,z+j*d/2,y))
 assert.equal(find(-27.62,0,.96,7.6)[6],D)
 assert.equal(find(-22.5,16.5,10,5)[6],D)
 assert.equal(find(-22.5,16.5,10.46,5.46)[6],Slate)
 assert(cyls.some(([x,z,r,y,h,c])=>x===-27&&z===-6&&h===4.88&&c===Slate))
 for(let [x,z] of [[-33,22],[-34,-15]])assert(cyls.some(b=>b[0]===x&&b[1]===z&&b[5]===D&&b[4]>5))
 for(let [x,z,w,d,y] of [[-33,6.2,4.08,1.16,6.51],[-33,-6.2,4.08,1.16,6.51],[-33.175,0,9.83,1.16,8.64]])assert(near(find(x,z,w,d)[4],y))
 for(let z of [-8.4,8.4])assert(rods.some(([a,b])=>near(a[1],5.55)&&near(a[2],z)&&near(a[0],-33)))
 assert(cyls.some(([x,z,r,y,h])=>x===26&&z===-14&&near(y+h,53.5)))
 assert(cyls.some(([x,z,r,y,h])=>x===23&&z===-4&&near(y+h,46.5)))
 assert(rods.some(([a,b,r])=>r===.87&&near(a[1],39.4)&&near(b[1],39.4)))
 assert(near(find(0,21.55,1.65,6.9)[4],17.68))
 assert(cyls.some(([x,z,r,y,h])=>!x&&!z&&near(y+h,98)))
 const ladder=rods.filter(([a,b,r])=>near(a[2],21.48)&&near(r,.055))
 assert.equal(ladder.length,10)
 assert(ladder.every(([a,b])=>a[1]>landing[4]+landing[5]&&a[1]<9.84))
 assert(near(find(-22.5,18.5,10.16,9.12)[4]+.28,4.6))
 assert.equal(rods.filter(([a,b,r])=>r===.092&&near(a[2],b[2])&&Math.abs(a[2])>=4&&Math.abs(a[2])<=8.4&&near(H((a[0]+33)/4.5,(a[1]-3.18)/3.45),1)).length,128)
 console.log({pilasters:piers.length+strips.length,westChimneys:flues.length,pipeClearanceLowerBound:gap-1.37})
 console.log({runs,windows,dormers:dormers.length,stacks:stacks.length+flues.length,flights:flights.length})
}




