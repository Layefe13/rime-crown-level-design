const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/'+'model.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
new Function(js)
assert.equal(html.split('v13 西翼东移靠拢与圆塔温房斜管精修版').length,4)
const core=js.slice(js.indexOf('const {sin:'),js.indexOf('let buffers='))
.replace(/(?:let )?westPart=/g,'tag=')
.replace('// N22:', 'tag="pipe"; // N22:')
.replace('for(let i=0;i<3;i++){let y=7.4','tag="";for(let i=0;i<3;i++){let y=7.4')
.replace('if(show(4)){','tag="";if(show(4)){')
.replace('function build()', 'let tag="";function build()')
.replace('each(12,i=>station','tag="body";each(12,i=>station')
.replace('const pitch=Math.atan2(-dir','tag="pipe";const pitch=Math.atan2(-dir')
.replace('rod(row(39.1)[i]', 'tag="guard";rod(row(39.1)[i]')
.replace('face([row(38.72)','tag="pipe";face([row(38.72)')
.replace('for(let ids of [[0,1,2,5,6]', 'tag="pipe";for(let ids of [[0,1,2,5,6]')
.replace('if(prev)loft','if(!runs)stations.push({q,d,next});if(prev)loft')
new Function('assert',core+';('+audit.toString()+')()')(assert)
function audit(){
 const island=globalThis.island={checked:false},groups={}
 globalThis.runs=0
 const stations=globalThis.stations=[]
 let count=0
 const halls=[],windows=[]
 const originalPalace=palace
 palace=(...args)=>{
 if(runs||zone!==1||Math.abs(args[0])!==9)return originalPalace(...args)
 let start=groups.hub.length
 originalPalace(...args)
 halls.push({args,q:groups.hub.slice(start).flat()})}
 const od=dormer,of=face,ol=line
 dormer=(...args)=>{if(!runs&&zone===1)windows.push(args.slice(0,3));if(!runs&&tag==='range')count++;od(...args)}
 function collect(q){
 if(runs&&runs!==24)return
 let key=({1:'hub',2:'base',5:'tower'})[zone]||tag
 if(!key)return
 for(let i=2;i<q.length;i++)(groups[key]??=[]).push([q[0],q[i-1],q[i]].map(([x,y,z])=>[x,y+lift,z]))}
 face=(q,...rest)=>{of(q,...rest);collect(q)}
 line=(x,y)=>{ol(x,y);if(zone!==3)collect([x,y,y])}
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
 let triangles=['range','rotundas','palm','socket','southSocket','crystal','glass','arcade','links','receiver','paving','pipe'].flatMap(k=>groups[k]||[])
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
 const pts=k=>groups[k].flat().map(([x,y,z])=>[x,y-2.6,z])
 const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b)
 function mirror(q){
 let key=v=>v.map(x=>Math.round(x*1e6)).join(),set=new Set(q.map(key))
 for(let [x,y,z] of q)assert(set.has(key([x,y,-z])),key([x,y,z]))}
 assert.equal(halls.length,2)
 for(let [i,{args}] of halls.entries())assert.deepEqual(args.slice(0,4),[i?9:-9,19.5,7,12])
 const local=({args,q})=>q.map(([x,y,z])=>[x-args[0],y,z].map(v=>Math.round(v*1e6)))
 assert.deepEqual(local(halls[0]),local(halls[1]))
 assert.equal(windows.length,20)
 mirror(windows.map(([x,z,t])=>[z,C(t),x]))
 console.log('Zone 1 mirrored portal halls and dormers OK')
 assert.equal(count,22)
 let roof=pts('range').filter(v=>v[1]>12.850001)
 mirror(roof);near(bounds(roof).hi[1],20.15)
 mirror(pts('crystal'));mirror(pts('glass'))
 near(bounds(pts('receiver')).hi[1],11.935)
 near(bounds(pts('palm')).hi[1],17.45)
 near(bounds(pts('links')).hi[1],11.15)
 near(bounds(pts('arcade')).hi[1],9.38)
 const above=(k,y)=>tree(groups[k].filter(t=>t.some(v=>v[1]>=y+2.6-1e-6)))
 check(above('arcade',8.4),above('rotundas',8.39),1.2)
 check(above('palm',11.8),above('range',12.85),.001)
 check(tree(groups.range),tree(groups.base),.7)
 console.log('22 dormers, reflected roof, portal and common wings, podium >=0.70 m, roof clearances OK')
 assert.equal(stations.length,44)
 for(let {q,d,next} of stations){
 assert.equal(next.length,16)
 for(let v of next){near(H(...sub(v,q)),.64);near(dot(d,sub(v,q)),0)}}
 near(dot(stations[11].d,unit(sub(stations[11].q,stations[0].q))),1)
 assert(groups.guard.length&&groups.body.length)
 check(tree(groups.guard),tree(groups.body),.01)
 console.log('Platform guardrails clear of pipe and collars')
 groups.pipe.push(...groups.guard,...groups.body)
 let pipe=tree(groups.pipe)
 for(let key of ['hub','base','tower']){
 check(pipe,tree(groups[key]),.9);console.log(key,'>= 0.90 m')}
 }
 globalThis.upload=()=>{
 if(!runs){geometry();support();for(let k in groups)delete groups[k]}
 if(runs===24){support()}
 for(let a of [faces,lines,shell,glazing])assert(a.length%6===0&&a.every(Number.isFinite))
 assert.equal(!!channelStart,section&&(!only||!focus||focus===4))
 let seen=new Set(),dup=0
 for(let a of [faces,shell,glazing])for(let i=0;i<a.length;i+=18){
 let key=[0,6,12].map(j=>Math.round(a[i+j]*1e5)+','+Math.round(a[i+j+1]*1e5)+','+Math.round(a[i+j+2]*1e5)).sort().join('|')
 if(seen.has(key)&&dup++<4)console.log(key)
 seen.add(key)}
 assert.equal(dup,0);runs++}
 for(section of [false,true])for(island.checked of [false,true])for(only of [false,true])for(focus=0;focus<=5;focus++)build()
 assert.equal(runs,48);console.log('48/48 finite, no duplicate triangles')
}







