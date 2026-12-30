#include<bits/stdc++.h>
using namespace std;
using B=unsigned char;
using V=float __attribute__((vector_size(16)));
V rgb(B*p){return V{float(p[0]),float(p[1]),float(p[2]),0};}
B*readf(string name){FILE*f=fopen(("work/"+name).c_str(),"rb");assert(f);fseek(f,0,2);int n=ftell(f);rewind(f);B*p=new B[n];fread(p,1,n,f);fclose(f);return p;}
float sat(float x){return min(1.f,max(0.f,x));}float sm(float a){a=sat(a);return a*a*(3-2*a);}
B *tex[8],*title[36],*logo[3];int ids[1248];
V sample(int n,float x,float y){
int w=n==4?3840:1536;if(n>=5){int q=(n-5)%4;n=5+(n-5)/4;w=1024;x=clamp(x,5.f,505.f)+(q%2)*512;y=clamp(y,6.f,760.f)+(q/2)*768;}
else{x=clamp(x,.1f,1534.f);y=clamp(y,.1f,1022.f);if(n==4)x*=2.5,y*=2.5;}
int a=x,b=y;float u=x-a,v=y-b;auto p=tex[n]+3*(a+b*w);auto q=p+w*3;return (rgb(p)*(1-u)+rgb(p+3)*u)*(1-v)+(rgb(q)*(1-u)+rgb(q+3)*u)*v;}
struct Shot{float t;int n;float x,y,h,X,Y,H,slide;};
Shot cuts[]={
{0,4,692,539,819,796,524,965,30},
{1.53,4,1046,306,508,1077,349,662,-24},
{3.95,5,247,426,625,266,372,713,19},
{7.15,6,242,425,659,269,370,710,-14},
{8.65,0,696,532,957,653,505,715,41},
{10.61,1,1113,512,924,1027,426,810,-33},
{12.38,1,412,389,737,533,457,864,24},
{14.25,0,498,461,816,389,510,739,-23},
{15.78,7,246,333,620,253,394,716,11},
{17.75,8,242,363,611,277,388,709,-13},
{19.2,9,275,389,719,252,303,561,18},
{21.7,10,260,343,657,275,419,640,-13},
{23.61,1,661,305,570,656,394,753,25},
{25.11,2,656,394,753,704,508,964,26},
{27.07,12,232,405,680,275,358,656,-20},
{28.34,3,1020,595,797,740,541,925,22},
{30.08,3,394,490,893,441,474,685,-19},
{31.86,11,253,361,685,296,341,544,8},
{34.31,3,1059,312,553,992,408,773,33},
{36.18,3,709,430,683,749,508,952,28},
{38.42,13,242,401,660,264,365,681,10},
{39.08,14,262,361,660,233,389,673,-11},
{39.8,3,677,484,718,681,511,950,17},
{40.84,4,681,511,950,755,504,941,23},
{41.91,15,255,394,721,273,449,595,12},
{44.96,16,225,385,674,261,337,615,-11},
{46.88,4,783,519,936,629,505,969,-60},
{52,4}};
const int W=1080,H=1920;B out[H][W][3];
int main(int argc,char**argv){
for(int i=0;i<8;i++)tex[i]=readf(to_string(i)+".bin");
for(int i=0;i<29;i++)title[i]=readf("words"+to_string(i));for(int i=0;i<3;i++)logo[i]=readf("head"+to_string(i));
ifstream in("work/times");for(int&i:ids)in>>i;
bool test=argc>1;int D=test?4:1;
for(int f=0;f<1248;f++){
if(test&&f%24!=11)continue;
float t=f/24.f;int j=0;while(cuts[j+1].t<=t)j++;Shot a=cuts[j];int n=a.n;
float u=(t-a.t)/(cuts[j+1].t-a.t),s=.55f*u+.45f*sm(u),h=a.h+s*(a.H-a.h),cx=a.x+s*(a.X-a.x),cy=a.y+s*(a.Y-a.y),dx=a.slide*(s-.5f);
auto head=logo[t<3.95||t>=46.88?2:1],words=title[ids[f]];
#pragma omp parallel for num_threads(6) schedule(static)
for(int r=0;r<H;r+=D){
float y=cy+(r-960)*h/H;
float shade=.59f*sm((490-r)/490.f)+.74f*sm((r-955)/657.f);
for(int k=0;k<W;k+=D){
float x=cx+(k-540)*h/H;
if(n<5){
float inv=max({1.f,(656-x)/168,(x-656)/260,(y-508)/111,(508-y)/131});
x+=dx*(inv-1.7f)*.36f;
}else x+=dx*(y-380)/335;
int z=n;
if(n==1&&j==5){
float begin=sm(u*1.52f)*1450-160;
if(1024-y+(1400-x)*.57f>begin)z=0;}
if(n==1&&j==6&&x<496&&y>97+x*.43f&&y<171+x*.58f&&x>sm(u*1.31f)*515)z=0;
if(j==13){
float dist=max({(656-x)/190,(x-656)/250,(505-y)/128,1.f});
float board=1+floor((dist-1)*5)*.2f+(x-655)*.00028f;
if(board>u*7.8f&&y<571)z=1;}
if(j==15){
if(x<491&&y<747)z=2;
if(x>=1009&&x<1149&&y<339)z=2;
if(x>563&&x<768&&y<599&&y>363)z=2;
if(y>603+max(0.f,(x-800)*.79f)&&y>604+420*sm((u-.24f)*1.42f))z=2;}
if((j==19||j==16||j==18)&&x>564&&x<778&&y>(j==19?405:363)&&y<602)z=2;
if(j==22&&x>564&&x<778&&y>405&&y<602&&abs(x-665)<101*(1-sm(1.6f*u)))z=2;
V col=sample(z,x,y);
if(j==15&&x>=1009&&x<1149&&y<339)col=sample(3,986,y+(1080-x)*.23f);
if(j==15&&y>603&&y<946&&x<1000&&x>490&&y<604+420*sm((u-.24f)*1.42f)) {
float base=603,lower=604+420*sm((u-.24f)*1.42f);
float row=floor(logf((y-490)/113.f)/.096f),edge=490+113*expf(row*.096f);
if(edge+13+(x-490)*.035f>lower)col=sample(2,x,y);}
if((j==12||j==13)&&z==1&&y<382&&x>484+(y-382)*1.1f&&x<776+(382-y)*.64f){
float d=505-y;
float q=1040/d;
float a1=(x-656)*1.3f/d;
float beam=abs(q*1.5f-roundf(q*1.5f)),rib=abs(a1*2.4f-roundf(a1*2.4f));
float lum=.88f+.035f*sinf(.1f*x+.3f*y)+.018f*sinf(2*x+3*y);
if(beam<.081f||rib<.063f)col=V{202,156,110,0}*(lum*(beam<.081f?(beam>.04f?.63f:1.f):(rib<.032f?.81f:.55f)));
else if(beam<.16f||rib<.094f)col*=.74f;
}
if(j==4&&y>619&&y<993){
float ray=fabs(x-651-.26f*(y-510));float d=min(ray,abs(y-758.f));if(d<5&&y<620+u*870)col+=V{110,10,1,0}*(1-d/5);}
if(j==7){float b=sm(((t-14.25f)*430-(490-x)+50)/95);if(x<488&&y<1040-.85f*x&&y>379+(x-490)*.71f)col=col*(1-b)+sample(2,x,y)*b;}
if(j==8){float rr=hypotf(x-264,(y-407)*1.85f);if(rr<167){float m=rr-103*u;col+=V{1,1,1,0}*(13*sinf(m*.41f)*expf(-m*m*.0012f)*sm(5*u));}}
if(j==18){float l=sm((t-34.82f)*5);float d=(x-1073)*(x-1073)+(y-311)*(y-311);col+=V{128,92,41,0}*(l*expf(-d/8200));}
float v=(k-540)/540.f;float light=1.018f-.069f*v*v+.022f*s;
if(n==4)light+=.063f;
col=(col*light)*(1-shade)+V{17,22,10,0}*shade;
B*p=r<400?head+(r*W+k)*4:r>=1190&&r<1750?words+((r-1190)*W+k)*4:nullptr;
if(p&&p[3])col=col*(1-p[3]/255.f)+rgb(p);
for(int d=0;d<3;d++)out[r/D][k/D][d]=clamp(col[d],0.f,255.f);
}}
for(int y=0;y<H/D;y++)fwrite(out[y],3,W/D,stdout);
}}
