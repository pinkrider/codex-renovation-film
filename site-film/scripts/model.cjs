const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas')
const data=name=>Uint8Array.from(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/../assets/'+name+'.bin.gz'))).buffer
const mesh=data('room'),cam=new Float32Array(data('path'))
const [N,L,count]=new Uint32Array(mesh,0,3),points=new Float32Array(mesh,12,N*8),idx=new Uint32Array(mesh,12+N*32,L),poses=new Float32Array(mesh,12+N*32+L*4)
module.exports=function render(t,W=900){
 const H=W*2/3,canvas=createCanvas(W,H),c=canvas.getContext('2d'),img=c.createImageData(W,H),buf=img.data,zbuf=new Float32Array(W*H).fill(Infinity)
 const pts=new Float32Array(N*6), f=Math.min(t,85.99),k=Math.floor(f),q=f-k
 const m=cam.slice(16*Math.floor(t),16*Math.floor(t)+16)
 for(let i=0;i<16&&t<144;i++)m[i]+=(cam[16*Math.floor(t)+16+i]-m[i])*(t%1)
 const pose=new Float32Array(count*12)
 for(let i=0;i<pose.length;i++)pose[i]=poses[k*count*12+i]*(1-q)+poses[(k+1)*count*12+i]*q
 for(let i=0;i<N;i++){
 let b=8*i,o=points[b+3]*12,a=6*i
 for(let j=3;j<6;j++,o+=4)pts[a+j]=pose[o]*points[b]+pose[o+1]*points[b+1]+pose[o+2]*points[b+2]+pose[o+3]
 let x=pts[a+3],y=pts[a+4],z=pts[a+5],d=x*m[12]+y*m[13]+z*m[14]+m[15]
 pts[a]=(1+(x*m[0]+y*m[1]+z*m[2]+m[3])/d)*W/2
 pts[a+1]=(1-(x*m[4]+y*m[5]+z*m[6]+m[7])/d)*H/2
 pts[a+2]=d>0&&(x||y||z)?(x*m[8]+y*m[9]+z*m[10]+m[11])/d:NaN
 }
 for(let i=0;i<L;i+=3){
 let a=idx[i]*6,b=idx[i+1]*6,d=idx[i+2]*6
 let X=pts[a],Y=pts[a+1],dx=pts[b]-X,dy=pts[b+1]-Y,ex=pts[d]-X,ey=pts[d+1]-Y,D=dx*ey-dy*ex
 if(Math.abs(D)<.01||!Number.isFinite(pts[a+2]+pts[b+2]+pts[d+2]))continue
 let x0=Math.max(0,Math.ceil(Math.min(X,X+dx,X+ex))),x1=Math.min(W-1,Math.max(X,X+dx,X+ex)),y0=Math.max(0,Math.ceil(Math.min(Y,Y+dy,Y+ey))),y1=Math.min(H-1,Math.max(Y,Y+dy,Y+ey))
 let p=idx[i]*8+4
 const A=pts[b+3]-pts[a+3],B1=pts[b+4]-pts[a+4],C=pts[b+5]-pts[a+5],E=pts[d+3]-pts[a+3],F=pts[d+4]-pts[a+4],G1=pts[d+5]-pts[a+5]
 const nx=Math.abs(B1*G1-C*F),ny=Math.abs(C*E-A*G1),nz=Math.abs(A*F-B1*E)
 let l=250*(1-(nx*.23+ny*.12)/(nx+ny+nz+.000001))
 let R=l*points[p],G=l*points[p+1],B=l*points[p+2]
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 let u=((x-X)*ey-(y-Y)*ex)/D,v=((y-Y)*dx-(x-X)*dy)/D
 if(u<0||v<0||u+v>1)continue
 let z=pts[a+2]*(1-u-v)+u*pts[b+2]+v*pts[d+2],j=y*W+x
 if(z>zbuf[j])continue
 let lit=1
 if(points[p+3]===1){
 const xx=pts[a+3]*(1-u-v)+pts[b+3]*u+pts[d+3]*v,yy=pts[a+4]*(1-u-v)+pts[b+4]*u+pts[d+4]*v
 lit=.91+.04*Math.sin(yy*123+Math.sin(xx*7))+.28*Math.exp(-((xx+.18+.13*(8-yy))**2))*Math.min(t/40,1)
 }
 zbuf[j]=z;buf[4*j]=R*lit;buf[4*j+1]=G*lit;buf[4*j+2]=B*lit;buf[4*j+3]=255
 }}
 c.putImageData(img,0,0);return canvas
}
