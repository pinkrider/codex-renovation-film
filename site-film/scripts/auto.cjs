// One command, two assets. No example geometry is consulted in plan mode.
const path=require('node:path'),fs=require('node:fs'),{spawnSync}=require('node:child_process')
const [plan,photo,out,config]=process.argv.slice(2)
if(!plan||!photo)throw Error('node scripts/auto.cjs plan.png photo.jpg [new-output] [optional.json]')
const settings={
 name:'SPACE STUDY',accent:'#EDCC94',background:'#1D302C',seconds:15,contact:'',cta:'預約初談',
 scenes:[
 ['平面配置','從格局，讀懂一個家。','先看牆面在哪裡，再看人怎麼走。'],
 ['牆面成形','沿著線條，空間立起。','平面圖上的每一道牆，都改變了視線。'],
 ['自然光','光落下，材質有了顏色。','從照片取出牆面和地面的色調。'],
 ['空間關係','換個角度，看見彼此。','視線跨過牆面，房間的關係就清楚了。'],
 ['完工照片','回到眼前的風景。','從圖面走到實景，看看空間最後的樣子。']
 ]}
const folder=config?path.dirname(path.resolve(config)):process.cwd()
const input={...settings,...(config?JSON.parse(fs.readFileSync(config,'utf8')):{}),plan:path.resolve(plan),photo:path.resolve(photo)}
for(const key of ['font','audio'])if(input[key])input[key]=path.resolve(folder,input[key])
const result=spawnSync(process.execPath,[path.join(__dirname,'build.cjs'),'-',out||'output-'+Date.now()],{input:JSON.stringify(input),stdio:['pipe','inherit','inherit']})
if(result.error)throw result.error
process.exitCode=result.status??1
