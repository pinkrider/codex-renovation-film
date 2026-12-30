const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path'),{execFileSync}=require('child_process')
const root=path.resolve(process.argv[2]||'output'),site=path.join(root,'site')
for(let i=0;i<360;i++)assert(fs.statSync(path.join(site,'frames',i+'.webp')).size>20)
const source=fs.readFileSync(path.join(site,'index.html'),'utf8').split('<script>')[1].split('</script>')[0]
const els={},events={}
function query(s){return els[s]??={style:{setProperty(){}},setAttribute(){},getContext(){return {clearRect(){},drawImage(){}}},offsetHeight:s==='main'?5200:1000}}
const scope={document:{body:query('body'),querySelector:query},scrollY:0,Image:class{complete=true;naturalWidth=1080},matchMedia:()=>({matches:false}),addEventListener:(n,f)=>events[n]=f,requestAnimationFrame:f=>{f();return 0}}
vm.runInNewContext(fs.readFileSync(path.join(site,'data.js'),'utf8')+'\n'+source,scope)
for(let k of [0,1,2,3,4,2,0]){
 scope.scrollY=(k+.5)*840;events.scroll();assert.equal(query('#num').textContent,'0'+(k+1)+' / 05')
}
if(!query('form').hidden){
 const submit=()=>query('form').onsubmit({preventDefault(){}})
 submit();assert.match(query('form').innerHTML,/示範時段/);submit();assert.match(query('form').innerHTML,/沒有建立實際預約/)
}
const streams=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',path.join(root,'story.mp4')])).streams
assert.equal(streams[0].width,1080);assert.equal(streams[0].height,1920);assert.equal(streams[0].r_frame_rate,'24/1')
console.log('OK',streams.map(x=>[x.codec_name,x.duration,x.nb_frames]))
if(fs.existsSync(path.join(root,'model.json'))){
 const m=JSON.parse(fs.readFileSync(path.join(root,'model.json')))
 assert.equal(JSON.stringify(scope.d||vm.runInNewContext('story.model',scope)),JSON.stringify(m))
 assert(fs.statSync(path.join(root,'model.obj')).size>100)
 assert(fs.statSync(path.join(root,'review.png')).size>100)
 let open=false
 query('#viewer').showModal=()=>open=true;query('#viewer').close=()=>open=false
 const canvas=require('@napi-rs/canvas').createCanvas(480,320)
 scope.drawSpace=(_,model,...args)=>require('../template/orbit.js')(canvas,model,...args)
 query('#explore').onclick();assert(open)
 let a=Buffer.from(canvas.data());query('#right').onclick();assert.notDeepEqual(a,canvas.data())
 query('#top').onclick();query('#reset').onclick()
 query('#close').onclick();assert(!open)
 console.log('OK: orbit and model consistency')
}
