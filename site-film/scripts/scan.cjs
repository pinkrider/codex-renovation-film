// Local, scale-independent extraction of orthogonal structural ink.
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs'),path=require('node:path')
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
function lighting(photo){
 const c=createCanvas(80,60).getContext('2d')
 c.drawImage(photo,0,0,80,60)
 const p=c.getImageData(0,0,80,60).data
 function sample(x0,y0,x1,y1,q){
  const rows=[]
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const k=(y*80+x)*4
   rows.push([p[k],p[k+1],p[k+2]])
  }
  rows.sort((a,b)=>avg(a)-avg(b))
  const band=rows.slice(Math.floor(rows.length*(q-.08)),Math.floor(rows.length*(q+.08)))
  return [0,1,2].map(i=>Math.round(avg(band.map(a=>a[i]))))
 }
 const left=avg(sample(0,0,40,40,.85)),right=avg(sample(40,0,80,40,.85))
 return {wall:sample(0,0,80,33,.76),floor:sample(4,45,76,60,.56),light:right-left>5?'right':left-right>5?'left':'center'}
}
async function scan(file,photo,options={}){
 const image=await loadImage(file),scale=768/Math.max(image.width,image.height)
 const w=Math.round(scale*image.width),h=Math.round(scale*image.height)
 if(Math.min(w,h)<100)throw Error('請裁切到單一平面圖，不含圖框或標題欄')
 const cv=createCanvas(w,h),ctx=cv.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(image,0,0,w,h)
 const rgb=ctx.getImageData(0,0,w,h).data,ink=new Uint8Array(w*h)
 for(let j=0;j<ink.length;j++)ink[j]=(rgb[j*4]*.3+rgb[j*4+1]*.59+rgb[j*4+2]*.11)<(options.threshold??155)
 const min=options.thickness??3,length=options.length??29,walls=[]
 for(let axis=0;axis<2;axis++){
  const width=axis?h:w,height=axis?w:h
  let active=[]
  for(let y=0;y<height;y++){
   let start=-1
   for(let x=0;x<=width;x++){
    if(x<width&&ink[axis?x*w+y:y*w+x]){if(start<0)start=x;continue}
    if(start<0)continue
    if(x-start>=length){
     let item=active.find(b=>b.end===y&&Math.abs(start-b.a)<9&&Math.abs(x-b.b)<9)
     if(item){item.a=Math.max(start,item.a);item.b=Math.min(item.b,x);item.end++}
     else active.push({a:start,b:x,y,end:y+1})
    }
    start=-1
   }
   for(const b of active)if(b.end===y)finish(b)
   active=active.filter(b=>b.end>y)
  }
  active.forEach(finish)
  function finish({a,b,y,end}){
   if(end-y>=min&&end-y<=48&&b-a>=length-5)walls.push(axis?[y,a,end,b]:[a,y,b,end])
  }
 }
 if(walls.length<4||walls.length>420)throw Error('牆線辨識不足或過於複雜，請提供正上方黑牆白底平面圖')
 const wall=new Uint8Array(w*h),closed=new Uint8Array(w*h),gap=options.maxGap??76
 for(const [x,y,X,Y] of walls)for(let j=y;j<Y;j++)wall.fill(1,j*w+x,j*w+X)
 closed.set(wall)
 // Bridge short openings only for region segmentation. Exported walls stay open.
 for(let axis=0;axis<2;axis++){
  const W=axis?h:w,H=axis?w:h
  for(let y=0;y<H;y++){
   const index=x=>axis?x*w+y:y*w+x
   let prev=-1
   for(let x=0;x<W;x++)if(wall[index(x)]){
    if(prev>=0&&x-prev<=gap+1&&x>prev+1){
     const l=index(prev),r=index(x),step=axis?w:1
     if(prev>=7&&x+7<W&&wall[l-step*7]&&wall[r+step*7])
      for(let i=prev+1;i<x;i++)closed[index(i)]=1
    }
    prev=x
   }
  }
 }
 const seen=closed.slice(),queue=new Int32Array(w*h),rooms=[],floor=new Uint8Array(w*h)
 for(let j=0;j<seen.length;j++){
  if(seen[j])continue
  let L=w,R=0,T=h,B=0,size=1,touch=false;queue[0]=j;seen[j]=1
  for(let i=0;i<size;i++){
   let v=queue[i],x=v%w,y=Math.floor(v/w)
   L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,y);B=Math.max(B,y)
   if(x===0||x===w-1||y===0||y===h-1)touch=true
   for(const n of [x?v-1:-1,x<w-1?v+1:-1,v-w,v+w])if(seen[n]===0){seen[n]=1;queue[size++]=n}
  }
  if(touch||size<w*h*.005||Math.min(R-L,B-T)<18)continue
  for(let i=0;i<size;i++)floor[queue[i]]=1
  rooms.push({box:[L,T,R+1,B+1],area:size})
 }
 rooms.sort((a,b)=>b.area-a.area)
 if(!rooms.length||rooms.reduce((n,r)=>n+r.area,0)<w*h*.08)throw Error('找不到封閉室內區域。請裁掉尺寸線、補齊外牆或檢查門洞寬度。未使用預設格局。')
 // Remove annotation boxes remote from the building.
 const structural=walls.filter(([x,y,X,Y])=>{
  for(let j=Math.max(y-3,0);j<Math.min(Y+3,h);j++)for(let i=Math.max(0,x-3);i<Math.min(X+3,w);i++)if(floor[j*w+i])return true
  return false
 })
 if(structural.length<4)throw Error('缺少連續外牆')
 for(let j=0;j<floor.length;j++)if(closed[j]&&!wall[j])floor[j]=1
 const slabs=[]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(!floor[y*w+x])continue
  let X=x,Y=y+1;while(X<w&&floor[y*w+X])X++
  top:while(Y<h){for(let i=x;i<X;i++)if(!floor[Y*w+i])break top;Y++}
  for(let i=y;i<Y;i++)floor.fill(0,w*i+x,w*i+X)
  slabs.push([x,y,X,Y])
 }
 const bounds=[Math.min(...structural.map(r=>r[0])),Math.min(...structural.map(r=>r[1])),Math.max(...structural.map(r=>r[2])),Math.max(...structural.map(r=>r[3]))]
 const span=Math.max(bounds[2]-bounds[0],bounds[3]-bounds[1])
 const height=options.wallHeight??.23*span
 if(!Number.isFinite(height)||height<=0||height>span)throw Error('wallHeight 超出範圍')
 const model={units:'normalized plan pixels',w,h,bounds,height,walls:structural,rooms,slabs,colors:lighting(photo)}
 ctx.fillStyle='#dc542688';for(const [x,y,X,Y] of structural)ctx.fillRect(x,y,X-x,Y-y)
 ctx.fillStyle='#3ba19740';for(const [x,y,X,Y] of slabs)ctx.fillRect(x,y,X-x,Y-y)
 return {model,overlay:cv.toBuffer('image/png')}
}
function obj(m){
 let s='# Concept model. Y up. No surveyed dimensions.\n',n=0
 for(const [group,list,z,Z] of [['floor',m.slabs,-3,0],['walls',m.walls,0,m.height]]){
  s+='g '+group+'\n'
  for(const [x,y,X,Y] of list){
   for(const h of [z,Z])for(const [a,b] of [[x,y],[X,y],[X,Y],[x,Y]])s+='v '+[a,h,b].join(' ')+'\n'
   for(const f of [[1,2,3,4],[8,7,6,5],[1,5,6,2],[2,6,7,3],[3,7,8,4],[4,8,5,1]])s+='f '+f.map(v=>v+n).join(' ')+'\n'
   n+=8
  }
 }
 return s
}
module.exports={scan,obj}
