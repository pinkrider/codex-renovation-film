// Orthographic cutaway. The browser and the exporter use the same 3D projection.
function drawSpace(canvas,m,progress,angle,tilt,zoom=1) {
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 ctx.clearRect(0,0,W,H)
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 const [x0,y0,x1,y1]=m.bounds,w=x1-x0,h=y1-y0,span=Math.max(w,h)
 const main=m.rooms[0].box
 const target=Math.atan2((main[0]+main[2]-x0-x1)/span,1)+.34
 const a=angle??(-target*ease((progress-.06)/.42)+(.52+target)*ease((progress-.46)/.39))
 const elevation=tilt??(Math.PI/2-.82*ease((progress-.11)/.55)+.17*ease((progress-.64)/.21))
 const rise=ease((progress-.13)/.31),height=Math.max(1,m.height*rise),light=ease((progress-.35)/.28)
 const C=Math.cos(a),S=Math.sin(a),A=Math.sin(elevation),B=Math.cos(elevation)
 const extX=Math.abs(C)*w+Math.abs(S)*h,extY=(Math.abs(S)*w+Math.abs(C)*h)*A+B*height
 const drift=angle==null?.11*Math.sin(progress*Math.PI):0
 const scale=.86*zoom*Math.min(W/extX,H/extY)
 const mx=(x0+x1)/2+drift*(main[0]+main[2]-x0-x1)*.5,my=(y0+y1)/2+drift*(main[1]+main[3]-y0-y1)*.5
 const pt=(x,y,z)=>[W*.5+scale*((x-mx)*C-(y-my)*S),H*.5+scale*(((x-mx)*S+(y-my)*C)*A-(z-height/2)*B)]
 const rgb=(v,t=1)=>'rgb('+v.map(k=>Math.max(0,Math.min(255,Math.round(k*t)))).join(',')+')'
 const mix=(v,q,t)=>v.map((k,i)=>k*(1-t)+q[i]*t)
 const wall=mix([242,237,224],m.colors.wall,.46*light)
 const floor=mix([226,220,201],m.colors.floor,.72*light)
 function face(vertices,color,edge=null){
  ctx.beginPath();vertices.forEach(v=>ctx.lineTo(...pt(...v)));ctx.closePath()
  ctx.fillStyle=color;ctx.fill()
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke()}
 }
 function quad(x,y,X,Y,z){return [[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]]}
 const side=m.colors.light==='right'?1:-1,sun=ctx.createLinearGradient(...pt(x0,y0,0),...pt(x1,y1,0))
 sun.addColorStop(0,rgb(floor,1-.16*light*side));sun.addColorStop(1,rgb(floor,1+.16*light*side))
 for(const r of m.slabs){
  const [x,y,X,Y]=r
  face(quad(...r,0),sun,rgb(floor))
  ctx.save();ctx.clip()
  for(let n=0;n<43;n++){
   let j=y0+n*span/42
   if(j>Y||j+span/42<y)continue
   ctx.beginPath();ctx.moveTo(...pt(x,j,0));ctx.lineTo(...pt(X,j,0))
   for(let i=x0+(n%3)*span/19;i<X;i+=span/6){ctx.moveTo(...pt(i,j,0));ctx.lineTo(...pt(i,j+span/42,0))}
   ctx.strokeStyle='rgba(71,48,26,'+(.055+.14*light)+')';ctx.lineWidth=.85;ctx.stroke()
  }
  if(rise>.01)for(const [l,t,R,b] of m.walls){
   const shadow=side*height*.22
   face([[l,t,0],[R,b,0],[R-shadow,b+height*.13,0],[l-shadow,t+height*.13,0]],'rgba(38,29,21,.12)')
  }
  ctx.restore()
 }
 const pieces=[]
 for(const [x,y,X,Y] of m.walls){
  const horizontal=X-x>Y-y,n=Math.ceil(Math.max(X-x,Y-y)/(span/32))
  for(let j=0;j<n;j++){
   const u=horizontal?(X-x)/n:0,v=horizontal?0:(Y-y)/n
   const l=x+u*j,t=y+v*j,r=horizontal?l+u:X,b=horizontal?Y:t+v
   pieces.push({l,t,r,b,depth:(l+r)*S+(t+b)*C})
  }
 }
 pieces.sort((u,v)=>u.depth-v.depth)
 for(const {l:x,t:y,r:X,b:Y} of pieces){
  const xF=S>0?X:x,yF=C>0?Y:y
  if(rise>.01){
   const surfaces=[[[x,yF,0],[X,yF,0],[X,yF,height],[x,yF,height]],[[xF,y,0],[xF,Y,0],[xF,Y,height],[xF,y,height]]]
   surfaces.forEach((q,i)=>{
    const g=ctx.createLinearGradient(...pt(...q[0]),...pt(...q[3]))
    g.addColorStop(0,rgb(wall,i?.56:.71));g.addColorStop(1,rgb(wall,i?.78:.94))
    face(q,g,g)
   })
  }
  const top=rgb(mix([66,64,53],wall,rise),1.09)
  face(quad(x,y,X,Y,height),top,top)
 }
}
if(typeof module!=='undefined')module.exports=drawSpace
