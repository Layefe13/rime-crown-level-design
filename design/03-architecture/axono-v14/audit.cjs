const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/'+'model.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
new Function(js)
assert.equal(html.split('v14 西翼中央主亭与南北双塔均衡精修版').length,4)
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
if(process.argv.includes('--render'))new Function('require','dir',js.slice(js.indexOf('const {sin:'),js.indexOf('let buffers='))+';('+render.toString()+')(require,dir)')(require,__dirname+'/_tmp_view')
else new Function('assert',core+';('+audit.toString()+')()')(assert)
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
 assert.equal(count,20)
 let roof=pts('range').filter(v=>v[1]>12.850001)
 mirror(roof);near(bounds(roof).hi[1],22.35)
 mirror(pts('crystal'));mirror(pts('glass'))
 near(bounds(pts('receiver')).hi[1],11.935)
 const north=pts('palm'),south=pts('rotundas')
 for(let q of [north,south]){
 near(bounds(q).hi[1],16.45)
 const rim=q.filter(v=>Math.abs(v[1]-11.42)<1e-6)
 near(bounds(rim).lo[0],-36.26);near(bounds(rim).hi[0],-24.74)
 near(Math.max(...rim.map(v=>Math.abs(v[2]))),26.71)
 }
 mirror([...north,...south].filter(v=>v[1]>8.4))
 const summit=roof.filter(v=>Math.abs(v[1]-20.55)<1e-6)
 for(let x of [-24.85,-18.65])assert(summit.some(v=>Math.abs(v[0]-x)<1e-6&&Math.abs(v[2]-1.8)<1e-6))
 console.log('Twin domes 16.45 m, pavilion 22.35 m, mirrored vertices OK')
 near(bounds(pts('links')).hi[1],9.85)
 near(bounds(pts('arcade')).hi[1],9.38)
 const above=(k,y)=>tree(groups[k].filter(t=>t.some(v=>v[1]>=y+2.6-1e-6)))
 check(above('arcade',8.4),above('rotundas',8.39),1.6)
 const light=bounds(pts('arcade').filter(v=>v[1]>8.4))
 near(light.lo[0],-23.2);near(light.hi[0],-14.1)
 const crystal=bounds(pts('crystal'))
 // Iron rib thickness may extend slightly past the glazing plane.
 assert(crystal.hi[0]<-27.43)
 for(let [k,s] of [['socket',-1],['southSocket',1]]){
 let seam=pts(k)
 for(let i=0;i<=20;i++){
 let x=-30.5+3.7*C(i*p/20),y=6.65+2.6*S(i*p/20)
 assert(seam.some(([u,v,w])=>H(x-u,y-v)<1e-6&&Math.abs(H(u+30.5,w-s*20.95)-5.55)<1e-6))}
 }
 console.log('42 arch seam samples and N05 skylight clearance >= 1.60 m OK')
 for(let k of ['palm','rotundas'])check(above(k,11.1),above('range',12.85),.001)
 check(tree(groups.range),tree(groups.base),.7)
 console.log('20 dormers, reflected roof, portal and common wings, podium >=0.70 m, roof clearances OK')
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
 if(runs===24){
 support()
 const hall=groups.range.flat()
 for(let s of [-1,0,1])for(let i=1;i<=14;i++){
 let x=(s?-19:-23.5)+(s?-1:1)*(4.5*(i-.5)/14+.1615)
 let y=2.6+(s?4.3:2)+i*2.3/14,z=s*2.51+(s?.97:1.34)
 assert(hall.some(([u,v,w])=>H(x-u,y-v,z-w)<1e-6))}
 console.log('42 cutaway stair treads OK')
 }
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








// node audit.cjs --render uses the same build and color buffers as WebGL.
function render(require,dir){
 const fs=require('fs'),{crc32,deflateSync}=require('zlib')
 fs.mkdirSync(dir,{recursive:true})
 function word(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
 function chunk(type,data){
 let b=Buffer.concat([Buffer.from(type),data])
 return Buffer.concat([word(data.length),b,word(crc32(b))])}
 const island=globalThis.island={checked:true}
 const views=[
 ['01_west_front',-25,16,0,0,0,68],
 ['02_sw_framing',-8,32,12,41,32,195],
 ['03_nw_framing',-23,10,-8,-63,68,79],
 ['04_top_plan',-12,0,0,90,90,84],
 ['05_south_rotunda_and_n05',-24,10,20,65,26,37],
 ['06_cutaway_central_stair_hall',-24,7,0,0,55,63]]
 globalThis.upload=()=>{}
 for(let i=0;i<views.length;i++){
 section=i===5;only=section||!i;focus=only?3:0;island.checked=!only
 if(i!==3)build()
 const [name,x,y,z,az,el,width]=views[i],a=az*p/180,b=el*p/180
 const W=2800,Ht=2000,k=W/width,N=W*Ht
 let depth=new Float32Array(N).fill(-Infinity),pixels=new Uint32Array(N).fill(i===1?0xc0d1dc:0xf5f3ec)
 function transform(buf){
 let out=new Float32Array(buf.length/2)
 for(let i=0,j=0;i<buf.length;i+=6){
 let u=buf[i]-x,v=buf[i+1]-y,w=buf[i+2]-z,d=w*S(a)-u*C(a)
 out[j++]=W/2+k*(u*S(a)+w*C(a))
 out[j++]=Ht/2-k*(v*C(b)-d*S(b))
 out[j++]=v*S(b)+d*C(b)}
 return out}
 const rgb=c=>Math.min(255,Math.round(c*255))
 function paint(buf,glass){
 let q=transform(buf)
 for(let j=0;j<q.length;j+=9){
 let x=q[j],y=q[j+1],z=q[j+2],u=q[j+3],v=q[j+4],m=q[j+6],n=q[j+7]
 let l=Math.max(0,Math.ceil(Math.min(x,u,m))),r=Math.min(W-1,Math.max(x,u,m)),t=Math.max(0,Math.ceil(Math.min(y,v,n))),end=Math.min(Ht-1,Math.max(y,v,n))
 if(l>r||t>end)continue
 u-=x;v-=y;m-=x;n-=y
 let det=u*n-v*m
 if(Math.abs(det)<1e-6)continue
 let R=rgb(buf[2*j+3]),G=rgb(buf[2*j+4]),B=rgb(buf[2*j+5]),col=R<<16|G<<8|B
 for(let h=t;h<=end;h++)for(let w=l;w<=r;w++){
 let f=((w-x)*n-(h-y)*m)/det,g=((h-y)*u-(w-x)*v)/det
 if(f<0||g<0||f+g>1)continue
 let i=h*W+w,d=z+f*(q[j+5]-z)+g*(q[j+8]-z)
 if(d<=depth[i])continue
 depth[i]=d
 if(!glass)pixels[i]=col
 else{let o=pixels[i];pixels[i]=(.58*R+.42*(o>>16))<<16|(.58*G+.42*(o>>8&255))<<8|(.58*B+.42*(o&255))|0}
 }}}
 paint(faces,false);paint(glazing,true)
 let q=transform(lines),ink=new Uint8Array(N)
 for(let j=0;j<q.length;j+=6){
 let x=q[j],y=q[j+1],z=q[j+2],u=q[j+3]-x,v=q[j+4]-y,d=q[j+5]-z,n=Math.ceil(Math.max(Math.abs(u),Math.abs(v)))
 for(let m=0;m<=n&&n;m++){
 let t=m/n,w=Math.round(x+t*u),h=Math.round(y+t*v),i=h*W+w
 if(w<0||h<0||w>=W||h>=Ht||ink[i]||depth[i]>z+d*t+.85/k)continue
 ink[i]=1;let o=pixels[i]
 pixels[i]=((o>>16)*.32+15)<<16|((o>>8&255)*.32+17)<<8|((o&255)*.32+21)|0}}
 let raw=Buffer.alloc(4201*1000),pos=0
 for(let y=0;y<Ht;y+=2){
 pos++
 for(let x=0;x<W;x+=2){
 let i=y*W+x
 for(let s of [16,8,0])raw[pos++]=((pixels[i]>>s&255)+(pixels[i+1]>>s&255)+(pixels[i+W]>>s&255)+(pixels[i+W+1]>>s&255)+2)>>2}}
 fs.writeFileSync(dir+'/'+name+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(1400),word(1000),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))
 console.log(name)}
}