const fs=require('node:fs'),path=require('node:path'),{spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas'),drawSpace=require('../template/orbit.js')
const base=path.resolve(__dirname,'..'),input=path.resolve(process.argv[2]||path.join(base,'story.json')),d=JSON.parse(fs.readFileSync(process.argv[2]==='-'?0:input,'utf8'))
const root=path.resolve(process.argv[3]||'output'),site=path.join(root,'site'),frames=path.join(site,'frames'),mp4=path.join(root,'story.mp4')
if(fs.existsSync(root))throw Error('目錄已存在，請指定新輸出路徑')
if(!Array.isArray(d.scenes)||d.scenes.length!==5||d.scenes.some(s=>!Array.isArray(s)||s.length!==3||s.some(x=>typeof x!=='string'||!x.trim())))throw Error('需要五組章名、標題和內文')
if(d.contact&&new URL(d.contact).protocol!=='https:')throw Error('預約連結須為 HTTPS')
for(let x of [d.accent,d.background])if(!/^#[a-f\d]{6}$/i.test(x))throw Error('色碼請填 #RRGGBB')
if(!Number.isInteger(d.seconds)||d.seconds<5||d.seconds>120)throw Error('seconds 須為 5 到 120 的整數')
if(spawnSync('ffmpeg',['-version']).status!==0)throw Error('請先安裝 FFmpeg')
function asset(file){return path.resolve(path.dirname(input),file)}
if(d.font&&!GlobalFonts.registerFromPath(asset(d.font),'LocalTC'))throw Error('找不到字型')
const font=d.font?'LocalTC':'Noto Serif CJK TC, PingFang TC, Microsoft JhengHei, serif'
async function build(){
 const photo=d.photo?await loadImage(asset(d.photo)):null
 if(d.audio&&!fs.existsSync(asset(d.audio)))throw Error('缺少音軌')
 let model,render
 if(d.plan){
  if(!photo)throw Error('需提供完工照')
  const {scan,obj}=require('./scan.cjs')
  const result=await scan(asset(d.plan),photo,d.detection)
  model=result.model
  fs.mkdirSync(root,{recursive:true})
  fs.writeFileSync(path.join(root,'review.png'),result.overlay)
  fs.writeFileSync(path.join(root,'model.json'),JSON.stringify(model,null,2))
  fs.writeFileSync(path.join(root,'model.obj'),obj(model))
  console.log('概念模型，非實測。區域數',model.rooms.length,'牆段數',model.walls.length)
  render=(_,width)=>{const c=createCanvas(width,width*2/3);drawSpace(c,model,current/359);return c}
 }else render=require('./model.cjs')
 let current=0
 fs.mkdirSync(frames,{recursive:true})
 fs.copyFileSync(path.join(base,'template/orbit.js'),path.join(site,'orbit.js'))
 fs.copyFileSync(path.join(base,'template/index.html'),path.join(site,'index.html'))
 let {name,accent,background,cta,contact,scenes}=d
 fs.writeFileSync(path.join(site,'data.js'),'const story='+JSON.stringify({name,accent,background,cta,contact,scenes,model}))
 let movie=createCanvas(1080,1920),g=movie.getContext('2d'),count=d.seconds*24,prev=-1,img
 const args=['-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','24','-i','pipe:0']
 if(d.audio)args.push('-i',asset(d.audio),'-map','0:v','-map','1:a:0','-af','apad','-c:a','aac','-b:a','192k')
 const ff=spawn('ffmpeg',[...args,'-t',String(d.seconds),'-c:v','libx264','-threads','4','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',mp4],{stdio:['pipe','inherit','inherit']})
 const finished=once(ff,'close')
 function line(s,x,y,size,col,max=912,face=font){
 g.fillStyle=col;g.font=size+'px '+face;g.fillText(s,x,y,max)}
 try{
 for(let i=0;i<count;i++){
 let id=Math.round(i/(count-1)*359)
 while(prev<id){
 prev++
 const k=Math.floor(prev/72),u=(prev%72)/72,p=[0,19,52,81,112,144],t=p[k]+(p[k+1]-p[k])*u
 current=prev;img=render(t,1080)
 if(photo&&k===4){
 let c=img.getContext('2d'),scale=Math.max(1080/photo.width,720/photo.height)
 c.globalAlpha=Math.min(1,u*3);c.drawImage(photo,(1080-photo.width*scale)/2,(720-photo.height*scale)/2,photo.width*scale,photo.height*scale)}
 fs.writeFileSync(path.join(frames,prev+'.webp'),img.toBuffer('image/webp',88))
 }
 const k=Math.floor(id/72),s=scenes[k],u=(id%72)/72
 g.fillStyle=background;g.fillRect(0,0,1080,1920)
 line(name,78,187,40,'#f8f4e9',735,'Georgia, '+font);line('0'+(k+1)+' / 05',866,187,32,accent,149,'Georgia')
 g.fillStyle=accent;g.fillRect(78,247,924,2)
 g.drawImage(img,0,346,1080,720)
 line('0'+(k+1)+'   /   '+s[0],78,1205,43,accent)
 line(s[1],74,1340,84,'#fff7e9')
 const chunks=Array.from(s[2]),mid=chunks.length>20?Math.ceil(chunks.length/2):chunks.length
 line(chunks.slice(0,mid).join(''),78,1453,44,'#eee9dc')
 line(chunks.slice(mid).join(''),78,1520,44,'#eee9dc')
 if(k===4)line(cta+'   ↗',78,1655,45,accent)
 g.fillStyle='#ffffff44';g.fillRect(78,1730,924,4);g.fillStyle=accent;g.fillRect(78,1730,924*(i+1)/count,4)
 if(!ff.stdin.write(Buffer.from(movie.data())))await once(ff.stdin,'drain')
 }
 }finally{ff.stdin.end()}
 const [code]=await finished;if(code)throw Error('影片輸出錯誤')
 console.log(site,mp4)
}
build().catch(e=>{console.error(e);process.exitCode=1})
