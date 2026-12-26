const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/'+'model.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
new Function(js)
assert.equal(html.split('v12 西翼主宅对称屋顶精修版').length-1,3)
assert(!js.includes('gatePassage'))
const core=js.slice(js.indexOf('const {sin:'),js.indexOf('let buffers='))
.replace(/(?:let )?westPart=/g,'tag=')
.replace('// N02','tag="atrium"; // N02')
.replace('// canal lodge','tag=""; // canal lodge')
.replace('// N22:', 'tag="pipe"; // N22:')
.replace('for(let i=0;i<3;i++){let y=7.4','tag="";for(let i=0;i<3;i++){let y=7.4')
.replace('if(show(4)){','tag="east";if(show(4)){')
.replace('// N16','tag=""; // N16')
.replace('function build()', 'let tag="";function build()')
.replace('const q=frame(x,z,t),w=l/n','recordBay(z,l,n);const q=frame(x,z,t),w=l/n').replace('function facade(x,z,t,l,n,y,top){','function facade(x,z,t,l,n,y,top){recordWall(x,z,l,n,y);')
.replace('wall=h+.35){','wall=h+.35){recordPortal(x,z,t,l,y);')
new Function('assert',core+';('+audit.toString()+')()')(assert)
function audit(){
 const island=globalThis.island={checked:false},groups={},gates={},windows={}
 let runs=0,bays=[],walls=[],joints=[]
 globalThis.recordBay=(...v)=>{if(!runs)bays.push(v)}
 globalThis.recordWall=(...v)=>{if(!runs)walls.push(v)}
 const oldDormer=dormer,dormers=[],doors=[]
 dormer=(x,z,t,y)=>{
 if(!runs&&tag==='range')dormers.push([x,z].map(v=>+v.toFixed(3)))
 oldDormer(x,z,t,y)}
 globalThis.recordPortal=(...args)=>{
 if((!runs||runs===24)&&args[0]===-24.2&&args[1]===-16.3)doors.push(args[4]??2)
}
 let gap
 const originalBox=box
 box=(x,z,w,d,y,h,...rest)=>{

 if(!runs&&zone===4)assert(!(w===1&&d===.27&&y>=20.2&&z>5&&z<11.2))
 if(!runs&&tag==='receiver')assert(!(w===.87&&d===.21))
 if(tag==='range'&&Math.abs(d-26.3)<1e-8&&Math.abs(w-2.2)<1e-8&&Math.abs(z-d/2+16.3)<1e-8)gap=+w.toFixed(5)
 originalBox(x,z,w,d,y,h,...rest)}
 const oldRod=rod,oldLine=line
 rod=(x,y,r,...rest)=>{
 if(!runs&&['pipe','receiver'].includes(tag)&&r>=.3)joints.push([tag,x,y,r])
 oldRod(x,y,r,...rest)}
 line=(x,y)=>{
 let key=zone===2?'base':zone===5?'tower':tag
 if(!runs&&['west','base','tower','atrium','pipe'].includes(key))
 (groups[key+'Edges']??=[]).push([x,y,y].map(([u,v,w])=>[u,v+lift,w]))
 oldLine(x,y)}
 const oldRoof=roof,oldFace=face,oldGable=gable
 roof=(x,...args)=>{
 let prior=tag
 if(Math.abs(x)===9)tag=x<0?'west':'eastGate'
 oldRoof(x,...args);tag=prior}
 gable=(...args)=>{if(!runs)windows[tag]=(windows[tag]||0)+1;oldGable(...args)}
 face=(q,...rest)=>{
 oldFace(q,...rest)
 if(runs&&runs!==24)return
 if(runs===24&&zone!==3)return
 let key=zone===2?'base':zone===5?'tower':tag
 if(!key)return
 for(let i=2;i<q.length;i++){
 let tri=[q[0],q[i-1],q[i]].map(([x,y,z])=>[x,y+lift,z])
 ;(groups[key]??=[]).push(tri)
 if(['west','eastGate'].includes(key))(gates[key]??=[]).push(tri.map(([x,y,z])=>[x+(key==='west'?9:-9),y,z].map(v=>Math.round(v*1e6))))
 }}
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 function bounds(q){
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v)
 for(let pt of q)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],pt[j]);hi[j]=Math.max(hi[j],pt[j])}
 return {lo,hi}}
 function tree(ts){
 let node=bounds(ts.flat()),d=sub(node.hi,node.lo),k=d.indexOf(Math.max(...d))
 if(ts.length<=4)return {...node,ts}
 ts.sort((a,b)=>a[0][k]-b[0][k])
 let m=ts.length>>1
 return {...node,l:tree(ts.slice(0,m)),r:tree(ts.slice(m))}}
 function far(a,b,g){
 let d=0
 for(let i=0;i<3;i++)d+=Math.max(0,a.lo[i]-b.hi[i],b.lo[i]-a.hi[i])**2
 return d>=g*g}
 // Any separating projection with the requested margin certifies Euclidean clearance.
 function separated(a,b,g){
 function axis(v){
 let len=H(...v)
 if(len<1e-10)return false
 let x=a.map(u=>dot(u,v)),y=b.map(u=>dot(u,v))
 return Math.max(Math.min(...x)-Math.max(...y),Math.min(...y)-Math.max(...x))>=g*len}
 const edges=q=>q.map((u,i)=>sub(u,q[(i+1)%3]))
 let e=edges(a),f=edges(b)
 if(axis(cross(e[0],e[1]))||axis(cross(f[0],f[1])))return true
 for(let u of e)for(let v of f)if(axis(cross(u,v)))return true
 for(let x of a)for(let y of b){
 let v=sub(x,y)
 if(axis(v))return true
 for(let u of [...e,...f])if(axis(cross(u,cross(v,u))))return true}
 return false}
 function check(a,b,g){
 if(far(a,b,g))return
 if(a.l){check(a.l,b,g);check(a.r,b,g);return}
 if(b.l){check(a,b.l,g);check(a,b.r,g);return}
 for(let x of a.ts)for(let y of b.ts)if(!far(bounds(x),bounds(y),g)&&!separated(x,y,g))throw Error(JSON.stringify({g,x,y}))}
 // Components are joined by shared vertices or triangle contacts within 1 mm.
 function support(){
 let triangles=['range','rotundas','glass','arcade','links','receiver','paving','pipe'].flatMap(k=>groups[k]||[])
 let parent=triangles.map((_,i)=>i),ground=parent.length
 parent.push(ground)
 function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 let vertices=new Map()
 const cells=triangles.map((q,i)=>{
 for(let a of q){
 let key=a.map(v=>Math.round(v*1e6)).join()
 if(vertices.has(key))parent[root(i)]=root(vertices.get(key))
 else vertices.set(key,i)
 if(a[1]<=2.62)parent[root(i)]=root(ground)}
 return {...bounds(q),i,q}}).sort((a,b)=>a.lo[0]-b.lo[0])
 let active=[]
 for(let a of cells){
 active=active.filter(b=>b.hi[0]+.001>=a.lo[0])
 for(let b of active){
 if(far(a,b,.001)||root(a.i)===root(b.i))continue
 if(!separated(a.q,b.q,.001))parent[root(a.i)]=root(b.i)}
 active.push(a)}
 let loose=new Map()
 for(let a of cells)if(root(a.i)!==root(ground))loose.set(root(a.i),a.q[0].map(v=>+v.toFixed(3)))
 console.log('Unsupported components',loose.size,[...loose.values()].slice(0,20))
 assert.equal(loose.size,0)
 }
 function passage(){
 assert.deepEqual(doors.splice(0),section?[2]:[2,6.83])
 if(section){
 const rim=groups.links.concat(groups.range).flat().filter(([x,y,z])=>Math.abs(z+16.3)<.6&&Math.abs(x+24.2)<2)
 const has=(x,y,z)=>rim.some(q=>H(...sub(q,[x,y+2.6,z]))<1e-6)
 for(let x of [-25.25,-23.15]){
 assert(has(x,7.55,-16.57))
 assert(has(x,6.83,-16.68))
 }
 assert(rim.every(([x,y])=>y<=10.150001&&(y<=9.430001||Math.abs(x+24.2)>=1.049999)))
 }
 const walls=groups.range.map(bounds)
 const clear=walls.filter(b=>b.hi[1]>4.60001&&b.lo[1]<12.79999&&b.hi[2]>-16.09999&&b.lo[2]<9.79999)
 let left=Math.max(...clear.filter(b=>b.lo[0]<-17).map(b=>b.hi[0]))
 let right=Math.min(...clear.filter(b=>b.hi[0]>-17).map(b=>b.lo[0]))
 for(let z of [-16.3,10])for(let x of [-18.2,-16])
 assert(groups.range.flat().some(q=>H(...sub(q,[x,4.6,z]))<1e-6))
 console.log('Passage limits',left,right)
 assert(Math.abs(right-left-2.2)<1e-6)
 }
 function geometry(){
 assert.deepEqual(gates.west,gates.eastGate)
 assert.equal(windows.west,10);assert.equal(windows.eastGate,10)
 console.log('Gate triangles',gates.west.length,'dormers',windows.west)
 assert.equal(gates.west.length,2866)
 assert.deepEqual(bays.filter(b=>b[2]===8),[[-10.05,12.5,8],[10.05,12.5,8]])
 assert.deepEqual(walls.filter(([x])=>x===-29).map(([,z,l,n])=>[z-l/2,z+l/2,n].map(a=>+a.toFixed(3))),[[-16.3,-3.8,5],[-3.8,3.8,3],[3.8,16.3,5]])
 assert(!walls.some(([x,,,,y])=>x===-29.2||y>=12.85&&x< -18))
 assert.equal(dormers.filter(([x,z])=>x===-29.04&&z>3.8).length,3)
 assert.equal(dormers.filter(([x])=>x===-18.16).length,10)
 assert.equal(dormers.filter(([,z])=>z===16.34).length,3)
 assert.equal(dormers.length,22)
 for(let [x,z] of dormers)assert(dormers.some(([u,v])=>x===u&&z===-v))
 const roof=groups.range.flat().map(([x,y,z])=>[x,y-2.6,z]).filter(q=>q[1]>12.85001)
 const key=q=>q.map(v=>Math.round(Math.abs(v)*1e5+1e-6)*Math.sign(v)).join(',')
 const vertices=new Set(roof.map(key))
 for(const [x,y,z] of roof){
 assert(vertices.has(key([x,y,-z])),key([x,y,z]))
 assert(y<=20.150001)
 if(y>19.34001)assert(Math.abs(x+23.6)<=.776&&Math.abs(Math.abs(z)-7.4)<=.601)
 }
 for(let s of [-1,1])for(let q of [[-27.45,16.6,s*13.85],[-25.85,18.75,s*11.6],[-23.94,20.15,s*7.64]])assert(vertices.has(key(q)))
 console.log('Mirrored Mansard and stacks',bounds(roof))
 for(let k of ['receiver','pipe'])assert(joints.some(([tag,x,y])=>tag===k&&H(...sub(x,[-15.75,11.95,13.85]))<1e-6&&y[1]>12.8))
 assert(joints.some(([tag,x,y])=>tag==='pipe'&&H(...sub(y,[21.3,42,.8]))<1e-6))
 const slope=30.05/37.05
 for(let [tag,x,y] of joints)if(tag==='pipe')for(let v of [x,y])
 assert(Math.abs(v[1]-11.95-slope*(v[0]+15.75))<1e-7)
  const north=bounds(groups.paving.filter(t=>t.some(q=>q[2]<-16.300001)).flat())
 assert(Math.abs(north.lo[0]+40.2)<.05&&Math.abs(north.hi[0]+18.2)<.05)
 assert(north.lo[2]>=-32&&north.lo[2]<=-29.8)
 const glass=groups.glass.flat().filter(q=>q[2]<-16.31)
 const crests=Array.from({length:12},(_,k)=>8.6+.315*k).filter(y=>glass.some(q=>Math.abs(q[1]-2.6-y)<1e-6))
 assert.equal(crests.length,12)
 console.log('N12',north,'chambers',crests.length,'apex',bounds(groups.rotundas.flat()).hi[1])
 assert.equal(+bounds(groups.rotundas.flat()).hi[1].toFixed(3),19.8)
 console.log('Symmetric bays and roof insertion OK, slope',slope)
 assert.equal(gap,2.2);console.log('Service floor',gap)
 let pipe=tree(groups.pipe.concat(groups.pipeEdges))
 for(let key of ['west','atrium','base','tower']){
 check(pipe,tree(groups[key].concat(groups[key+'Edges'])),.75);console.log(key,'>= .75')}
 }
 globalThis.upload=()=>{
 if(!runs){geometry();passage();support();for(let k in groups)delete groups[k]}
 if(runs===24){passage();support()}
 for(let a of [faces,lines,shell])assert(a.length%6===0&&a.every(Number.isFinite))
 assert.equal(!!channelStart,section&&(!only||!focus||focus===4))
 let seen=new Set(),dup=0
 for(let a of [faces,shell])for(let i=0;i<a.length;i+=18){
 let key=[0,6,12].map(j=>Math.round(a[i+j]*1e5)+','+Math.round(a[i+j+1]*1e5)+','+Math.round(a[i+j+2]*1e5)).sort().join('|')
 if(seen.has(key)&&dup++<4)console.log(key)
 seen.add(key)}
 assert.equal(dup,0);runs++}
 for(section of [false,true])for(island.checked of [false,true])for(only of [false,true])for(focus=0;focus<=5;focus++)build()
 assert.equal(runs,48);console.log('48/48 finite, no duplicate triangles')
}







