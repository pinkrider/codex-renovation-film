const path=require('node:path'),fs=require('node:fs'),{spawnSync}=require('node:child_process')
const input=path.resolve(process.argv[2]||path.join(__dirname,'../../input'))
if(!fs.existsSync(input))throw Error('請建立 input 資料夾並放入 plan.png 與 photo.jpg')
const files=fs.readdirSync(input)
function image(name){
 const list=files.filter(s=>new RegExp('^'+name+'[.](png|webp|jpe?g)$','i').test(s))
 if(list.length!==1)throw Error('請提供一個 '+name+' 檔案（PNG、JPG、WebP），確認沒有同名檔或重複副檔名')
 return path.join(input,list[0])
}
const out=path.join(path.dirname(input),'output-'+Date.now())
const run=spawnSync(process.execPath,[path.join(__dirname,'auto.cjs'),image('plan'),image('photo'),out],{stdio:'inherit'})
if(run.status!==0)process.exit(1)
const check=spawnSync(process.execPath,[path.join(__dirname,'check.cjs'),out],{stdio:'inherit'})
process.exitCode=check.status??1
