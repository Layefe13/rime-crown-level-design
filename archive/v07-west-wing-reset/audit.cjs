const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/'+'model.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
new Function(js)
assert.equal(html.split('v7 西翼L形法式宫殿与独立温室版').length,3)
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
new Function('assert',core+';('+audit.toString()+')()')(assert)
function audit(){
 const island=globalThis.island={checked:false},groups={},gates={},windows={}
 let runs=0
 const steps=[],originalBox=box
 box=(x,z,w,d,y,h,...rest)=>{
 if(!runs&&tag==='receiver'&&w===1.46)steps.push([z,y,h])
 if(!runs&&tag==='range'&&d===11&&h===.36)assert(Math.abs(w-2.2)<1e-8)
 originalBox(x,z,w,d,y,h,...rest)}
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
 let triangles=['range','keep','rotundas','glass','arcade','links','receiver','paving'].flatMap(k=>groups[k]||[])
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
 function geometry(){
 assert.deepEqual(gates.west,gates.eastGate)
 assert.equal(windows.west,10);assert.equal(windows.eastGate,10)
 console.log('Gate triangles',gates.west.length,'dormers',windows.west)
 assert.equal(steps.length,14)
 for(let i=1;i<steps.length;i++){
 let [z,y,h]=steps[i]
 assert(Math.abs(z-steps[i-1][0]-.3)<1e-8&&Math.abs(y+h-steps[i-1][1])<1e-8)}
 assert(Math.abs(steps.at(-1)[1]-4.6)<1e-8)
 let pipe=tree(groups.pipe)
 console.log('Pipe triangles',groups.pipe.length)
 for(let [key,g] of Object.entries({west:.8,atrium:1.2,base:.5,tower:.5,east:.45,range:.45,keep:.45,rotundas:.45})){
 check(pipe,tree(groups[key]),g);console.log(key,'>=',g)}
 let gap=bounds(groups.range.flat()).lo[0]-bounds(groups.glass.flat()).hi[0]
 console.log('Courtyard',gap);assert(gap>=3)
 for(let [a,b] of [['receiver','range'],['receiver','west'],['glass','keep'],['glass','rotundas'],['range','rotundas']])check(tree(groups[a]),tree(groups[b]),.05)
 }
 globalThis.upload=()=>{
 if(!runs){geometry();support();for(let k in groups)delete groups[k]}
 if(runs===24)support()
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

