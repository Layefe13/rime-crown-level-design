const fs=require('node:fs'), assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/model.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
new Function(js)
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
 if(record){
 let dup=0,examples=[]
 for(let i=0;i<faces.length;i+=18){
 let pts=[0,6,12].map(k=>faces.slice(i+k,i+k+3).map(x=>Math.round(x*1e5)).join(',')).sort().join('|')
 if(seen.has(pts)){dup++;if(examples.length<30)examples.push(pts.split("|")[0])}
 seen.add(pts)}
 console.log({triangles:faces.length/18,dup,examples});assert.equal(dup,0)
 }
 }
 const counts=new Map(), totals=[0,0]
 const zones=new Set(),emit=vertex
 vertex=(arr,q,c,f)=>{zones.add(zone);emit(arr,q,c,f)}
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
 assert(boxes.some(b=>b[2]>=w&&b[3]>=.4&&inside(b,X,Z,Y,.001))||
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
 console.log({runs,windows,dormers:dormers.length,stacks:stacks.length,flights:flights.length})
}


