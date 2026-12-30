const {createCanvas}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path')
const out=process.argv[2];fs.mkdirSync(out,{recursive:true})
for(const id of ['A','B','C','blank']){
 const c=createCanvas(800,620),g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,800,620)
 function line(points,size=12){
  g.beginPath();g.lineWidth=size;g.lineJoin='miter';g.strokeStyle='#242522'
  for(const [x,y] of points)g.lineTo(x,y);g.stroke()
 }
 if(id==='A'){line([[40,40],[760,40],[760,580],[40,580],[40,34]])
 line([[460,40],[460,300]]);line([[460,364],[460,580]])}
 if(id==='B'){line([[40,40],[740,40],[740,320],[470,320],[470,580],[40,580],[40,34]])
 line([[40,320],[220,320]]);line([[279,320],[470,320]])
 line([[470,40],[470,185]]);line([[470,245],[470,320]])}
 if(id==='C'){
 line([[175,30],[625,30],[625,590],[175,590],[175,24]])
 line([[175,250],[350,250]]);line([[405,250],[625,250]])
 line([[175,413],[450,413]]);line([[509,413],[625,413]])
 line([[10,10],[780,10]],1);line([[210,70],[320,70],[320,210],[210,210],[210,70]],2)
 }
 fs.writeFileSync(path.join(out,id+'.png'),c.toBuffer('image/png'))
}
