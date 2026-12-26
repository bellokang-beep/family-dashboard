/* 움직이는 사진. 사진의 정해 둔 자리만 WebGL로 흔든다. iPadOS 15 Safari 문법만 사용.
   자리(가려진 부분)는 사진 픽셀 좌표의 다각형: water 물, leaf 잎, glow 불빛, sky 구름,
   cloth 옷자락·베일·커튼(kind 5), keep 절대 움직이지 않는 자리(얼굴·손·몸) */
function Live(cv){
var gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)return null;
var VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}',
FS=['precision highp float;varying vec2 v;uniform sampler2D I,M;uniform vec2 c,s;uniform float t,h,on,kind;',
'float n1(float x){return sin(x)*.5+sin(x*2.17+1.3)*.3+sin(x*4.71+.7)*.2;}',
'void main(){vec2 u=c+(v-.5)*s;vec4 m=texture2D(M,u)*on;vec2 d=vec2(0.);float k=0.;',
// 물: 멀수록 잔물결이 촘촘하다
'if(kind>4.5){if(m.r>.004){float f=.6+.4*sin(t*.33+u.x*3.);float a1=sin(t*.85+u.y*9.+u.x*5.),a2=sin(t*1.35-u.y*15.+u.x*19.);d+=m.r*f*vec2(a1*.0042+a2*.0018,sin(t*.7+u.x*14.)*.0016);k+=m.r*a2*.012;}}',
'else if(m.r>.004){float z=max(u.y-h,0.);float L=log(z+.03)*26.;float a=.0012+z*.017;',
' float j=sin(u.x*9.+t*.31+L*.23)*1.6+sin(u.x*23.-t*.47+L*.61)*.9;float w1=sin(L*1.3-t*1.25+u.x*7.+j),w2=sin(L*2.6-t*1.9-u.x*17.+1.7-j*1.3),w3=sin(L*5.1-t*2.8+u.x*41.+j*2.1);',
' d+=m.r*a*vec2(w1*.55+w2*.35+w3*.18,(w2*.4+w1*.3)*.35);k+=m.r*(w1*w2*.045+w2*w3*.035);}',
// 잎: 큰 바람과 잔떨림
'if(m.g>.004){float g=.65+.35*sin(t*.37+u.x*2.);d+=m.g*g*vec2(sin(t*.9+u.x*8.+u.y*6.)*.0030+sin(t*2.1+u.x*31.-u.y*23.)*.0012,sin(t*1.3+u.x*17.+u.y*11.)*.0014);}',
'vec3 q=texture2D(I,u+d).rgb;',
// 구름: 두 장을 번갈아 섞어 끊김 없이 흐르게 한다
'float sk=texture2D(M,u).a;',
'if(kind>.5&&kind<1.5){float a=(1.-sk)*on;if(a>.004){float p1=fract(t/26.),p2=fract(t/26.+.5);vec2 o=vec2(-.045,0.)*a;vec3 q1=texture2D(I,u+o*(p1-.5)).rgb,q2=texture2D(I,u+o*(p2-.5)).rgb;q=mix(q,mix(q1,q2,abs(p1*2.-1.)),a);}}',
'float l=dot(q,vec3(.3,.59,.11));q*=1.+k*(.6+l*1.6);',
// 불빛
'if(m.b>.004){float b;if(kind>1.5&&kind<2.5){b=n1(t*2.3)*.07+n1(t*7.9)*.045;q*=1.+m.b*b;q.r*=1.+m.b*b*.25;}',
' else if(kind>2.5&&kind<3.5){float e=smoothstep(.965,1.,sin(t*.61)*sin(t*.43+1.));b=sin(t*1.1)*.05-e*(.32+.2*sin(t*41.));q*=1.+m.b*b;}',
' else if(kind>3.5&&kind<4.5){b=sin(t*.7+u.x*21.+sin(t*.5+u.y*17.))*.5+sin(t*1.1-u.x*37.+u.y*29.)*.5;q*=1.+m.b*b*.16;}',
' else{float g=smoothstep(.8,1.,l);b=sin(t*1.7+u.x*63.+u.y*41.)*.6+sin(t*2.9-u.x*97.)*.4;q*=1.+m.b*g*b*.15;}}',
'gl_FragColor=vec4(q,1.);}'].join('\n');
function sh(y,x){var o=gl.createShader(y);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
var P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);var pa=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(pa);gl.vertexAttribPointer(pa,2,gl.FLOAT,false,0,0);
var U={};['I','M','c','s','t','h','on','kind'].forEach(function(n){U[n]=gl.getUniformLocation(P,n)});gl.uniform1i(U.I,0);gl.uniform1i(U.M,1);
function tex(i){var x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(a){gl.texParameteri(gl.TEXTURE_2D,a[0],a[1])});return x}
tex(0);tex(1);
var S=null,W=1,H=1,on=1;
// 가림판: 다각형을 작게 그려 가장자리를 흐린다. 채널마다 따로 그린다.
function mask(o,w,h){
 var k=.25,kk=320/Math.max(w,h),mw=Math.round(w*kk),mh=Math.round(h*kk),out=new Uint8Array(mw*mh*4),c=document.createElement('canvas'),g=c.getContext('2d');c.width=mw;c.height=mh;
 var keep=null;['keep','water','leaf','glow','sky'].forEach(function(n,ci){ci--;if(!(n==='water'&&o.cloth||o[n])){if(n==='keep')keep=null;else for(var e=ci;e<out.length;e+=4)out[e]=ci===3?255:0;return}
  g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,mw,mh);
  ((n==='water'&&o.cloth)||o[n]||[]).forEach(function(q){var a=q,al=1;if(typeof q[0]==='number'){al=q[0];a=q.slice(1)}g.fillStyle='rgba(255,255,255,'+al+')';g.beginPath();a.forEach(function(z,i){g[i?'lineTo':'moveTo'](z[0]*k,z[1]*k)});g.closePath();g.fill();if(n==='keep'){g.strokeStyle='#fff';g.lineJoin='round';g.lineWidth=36*k;g.stroke()}});
  var d=g.getImageData(0,0,mw,mh).data,a=new Float32Array(mw*mh),b=new Float32Array(mw*mh),r=n==='sky'?7:n==='glow'?5:2,i,x,y,j,s,t;
  for(i=0;i<a.length;i++)a[i]=d[i*4];
  for(t=0;t<2;t++){
   for(y=0;y<mh;y++)for(x=0;x<mw;x++){s=0;for(j=-r;j<=r;j++)s+=a[y*mw+Math.max(0,Math.min(mw-1,x+j))];b[y*mw+x]=s/(2*r+1)}
   for(y=0;y<mh;y++)for(x=0;x<mw;x++){s=0;for(j=-r;j<=r;j++)s+=b[Math.max(0,Math.min(mh-1,y+j))*mw+x];a[y*mw+x]=s/(2*r+1)}
  }
  if(n==='keep'){keep=a;return}
  if(keep)for(i=0;i<a.length;i++)a[i]*=1-Math.min(1,keep[i]/200);
  for(i=0;i<a.length;i++)out[i*4+ci]=ci===3?255-a[i]:a[i];
 });
 c.width=c.height=0;gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,mw,mh,0,gl.RGBA,gl.UNSIGNED_BYTE,out)}
return{
 set:function(img,o){S=o;W=img.naturalWidth;H=img.naturalHeight;gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);mask(o,W,H)},
 free:function(){S=null;var e=gl.getExtension('WEBGL_lose_context');if(e)e.loseContext();cv.width=cv.height=1},
 move:function(v){on=v?1:0},
 draw:function(t){if(!S)return;
  var e=on?.5-.5*Math.cos(t/(S.time||26)*Math.PI*2):0,A=S.from,B=S.to,x=A[0]+(B[0]-A[0])*e,y=A[1]+(B[1]-A[1])*e,z=A[2]+(B[2]-A[2])*e,k=Math.max(cv.width/W,cv.height/H)*z,sx=cv.width/k/W,sy=cv.height/k/H;
  x=Math.min(1-sx/2-.003,Math.max(sx/2+.003,x));y=Math.min(1-sy/2-.003,Math.max(sy/2+.003,y));
  gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.c,x,y);gl.uniform2f(U.s,sx,sy);gl.uniform1f(U.t,t);gl.uniform1f(U.h,S.horizon||0);gl.uniform1f(U.on,on);gl.uniform1f(U.kind,S.kind||0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  return{x:x,y:y,sx:sx,sy:sy}}
}}
// 사진마다 움직일 자리(긴 변 1280 기준 좌표)
var MOTION={"1btu7fw":{"horizon":0.6,"from":[0.5,0.55,1.03],"to":[0.5,0.6,1.12],"water":[[[0,690],[230,628],[360,580],[425,542],[560,535],[675,538],[690,570],[830,620],[1010,648],[1280,700],[1280,870],[0,870]]],"glow":[[[0,250],[170,250],[200,320],[440,320],[560,385],[760,385],[900,415],[930,440],[1280,400],[1280,510],[0,520]]],"leaf":[[[950,380],[1130,370],[1280,400],[1280,500],[950,490]]]},"10f0ib3":{"kind":1,"horizon":0.655,"from":[0.46,0.5,1.04],"to":[0.56,0.5,1.09],"water":[[[508,625],[560,612],[660,598],[800,580],[850,578],[750,606],[755,632],[900,664],[1280,702],[1280,870],[525,870],[505,740]]],"leaf":[[[200,715],[400,600],[500,625],[495,860],[200,870]],[[775,592],[960,560],[1280,590],[1280,665],[900,648]]],"sky":[[[0,-40],[1280,-40],[1280,345],[1000,385],[780,390],[520,380],[410,315],[250,285],[190,235],[120,200],[0,215]]]},"5wj6nw":{"horizon":0.63,"from":[0.42,0.5,1.04],"to":[0.36,0.56,1.14],"water":[[[0,838],[330,690],[535,592],[640,585],[590,650],[575,690],[440,690],[395,780],[340,870],[0,870]]],"leaf":[[[30,0],[590,0],[640,205],[500,310],[330,300],[180,110]],[[640,60],[940,90],[950,330],[800,330],[640,220]],[[1120,90],[1280,70],[1280,470],[1120,310]],[[0,480],[225,520],[225,680],[0,690]],[[590,570],[740,330],[825,480],[770,700],[640,870],[420,870],[450,700],[575,700]]],"glow":[[[260,330],[430,330],[430,410],[260,420]],[[810,495],[915,495],[915,550],[810,550]],[[1015,505],[1280,505],[1280,560],[1015,560]]]},"e8h087":{"kind":2,"from":[0.5,0.6,1.02],"to":[0.42,0.68,1.25],"glow":[[0.45,[-20,560],[620,560],[873,900],[873,1300],[-20,1300]],[[165,770],[475,770],[475,990],[165,990]]]},"1hjumtb":{"kind":3,"from":[0.5,0.5,1.03],"to":[0.58,0.45,1.16],"glow":[[[775,155],[885,155],[895,595],[775,595]],[0.5,[285,530],[440,530],[440,630],[285,630]]],"leaf":[[[0,180],[120,220],[130,560],[0,600]]]},"uqhsea":{"kind":4,"time":34,"from":[0.5,0.78,1.02],"to":[0.5,0.38,1.02],"leaf":[[[0,0],[850,0],[850,1010],[560,1040],[400,1030],[300,1005],[215,1005],[130,1060],[0,1090]]],"glow":[[0.8,[0,0],[850,0],[850,1000],[300,990],[0,990]],[[70,1195],[520,1190],[540,1300],[40,1300]]]},"11q6pwq":{"kind":5,"petals":1,"time":30,"from":[0.5,0.36,1.02],"to":[0.5,0.56,1.12],"leaf":[[[0,310],[190,440],[245,590],[200,645],[0,640]],[[600,470],[853,290],[853,480],[745,490],[650,515],[605,590]],[[90,900],[215,900],[215,1010],[110,1050]],[[195,800],[290,760],[290,880],[215,930]],[[575,880],[690,880],[690,1020],[600,1010]]],"cloth":[[[400,840],[490,840],[540,700],[570,900],[700,1120],[830,1220],[830,1280],[265,1280],[270,1200],[350,1000]]],"keep":[[[350,565],[490,590],[490,800],[400,840],[350,1000],[310,1090],[295,900],[330,650]],[[0,690],[180,690],[190,860],[80,890],[0,1100]],[[655,530],[853,500],[853,1180],[760,1150],[700,900],[620,870]]]},"1n7960u":{"kind":5,"time":30,"from":[0.5,0.4,1.02],"to":[0.5,0.5,1.1],"leaf":[[[-20,250],[225,268],[225,640],[-20,665]],[[690,775],[800,800],[790,960],[665,925]]],"cloth":[[[500,720],[620,720],[660,850],[705,1040],[790,1120],[770,1230],[640,1262],[520,1230],[400,1170],[430,960]],[[385,800],[465,810],[440,960],[415,1090],[355,1050],[370,900]]],"keep":[[[285,340],[380,340],[440,500],[440,760],[390,790],[370,1080],[230,1190],[230,780],[170,680],[180,560],[230,480],[285,440]],[[490,355],[590,355],[630,500],[655,770],[675,800],[650,830],[620,760],[595,640],[500,640],[470,520]],[[410,755],[458,765],[455,805],[415,810]]]},"123dzuv":{"kind":5,"time":30,"from":[0.5,0.34,1.02],"to":[0.5,0.32,1.12],"leaf":[[[-20,250],[270,285],[262,470],[130,560],[60,680],[-20,700]],[[600,1030],[700,1040],[715,1180],[600,1240],[580,1130]]],"keep":[[[280,130],[530,130],[530,600],[560,1000],[600,1090],[560,1280],[60,1280],[50,640],[140,550],[250,480]]]},"oqp2da":{"kind":5,"time":30,"from":[0.5,0.5,1.02],"to":[0.52,0.48,1.1],"cloth":[[[800,535],[1000,530],[1280,620],[1280,851],[430,820],[300,690],[300,560],[560,480],[760,500]],[[0,480],[220,395],[420,390],[420,460],[280,510],[130,580],[0,610]],[[745,250],[775,260],[830,480],[800,520],[760,420]]],"leaf":[[0.7,[415,350],[600,350],[612,400],[540,412],[470,398],[430,385]]],"keep":[[[600,70],[725,75],[735,280],[735,400],[700,440],[560,455],[470,460],[430,430],[560,425],[600,370],[600,230]],[[10,620],[130,585],[290,530],[295,640],[60,680]]]},"1gpa718":{"kind":5,"time":30,"from":[0.5,0.3,1.02],"to":[0.5,0.36,1.12],"leaf":[[[0,0],[853,0],[853,480],[590,470],[590,380],[600,250],[410,300],[410,540],[200,540],[200,300],[90,380],[0,500]],[[380,560],[600,500],[690,560],[740,600],[720,690],[640,770],[560,790],[450,720]]],"cloth":[[[150,370],[185,440],[205,600],[215,900],[222,1280],[0,1280],[0,720],[90,480]]],"keep":[[[175,262],[380,265],[415,400],[380,520],[370,570],[460,760],[640,810],[640,930],[480,1000],[300,1060],[225,1040],[215,850],[195,640],[250,520]],[[605,165],[845,165],[853,480],[853,1280],[420,1090],[640,900],[700,700],[740,560],[680,490],[605,390]]]},"1qr2va9":{"kind":5,"time":34,"from":[0.5,0.72,1.02],"to":[0.5,0.42,1.02],"leaf":[[[0,0],[290,20],[440,200],[600,250],[620,0],[853,0],[853,1220],[700,1240],[640,860],[500,740],[380,770],[300,1000],[200,1240],[0,1280]]],"cloth":[[[375,830],[345,900],[330,1060],[440,1090],[470,1180],[495,1280],[180,1280],[270,1060],[330,900]]],"keep":[[[390,765],[470,770],[500,745],[580,750],[600,860],[710,1000],[640,1280],[495,1280],[470,1100],[420,1040],[345,1045],[345,960],[395,870]]]},"94nwy4":{"kind":5,"time":30,"from":[0.52,0.36,1.02],"to":[0.52,0.42,1.14],"leaf":[[[290,700],[340,690],[430,690],[465,715],[410,770],[405,825],[340,770]]],"cloth":[[[345,840],[425,850],[400,930],[330,1010],[430,1040],[460,1060],[330,1115],[185,1060],[290,980]]],"keep":[[[290,170],[390,170],[460,400],[590,370],[700,640],[680,840],[560,900],[530,1200],[440,1200],[440,1040],[325,1010],[420,900],[445,730],[330,680],[295,670],[270,340]]]},"14cl8su":{"kind":5,"time":30,"from":[0.5,0.42,1.02],"to":[0.5,0.38,1.16],"cloth":[[[345,380],[310,450],[262,580],[310,592],[325,500]],[[480,390],[520,480],[552,580],[510,596],[500,500]],[[345,1080],[455,1080],[540,1190],[470,1250],[300,1240],[220,1185],[320,1120]]],"leaf":[[[375,800],[440,800],[440,870],[395,922],[360,890]]],"keep":[[[368,310],[455,310],[480,450],[478,600],[495,650],[480,660],[350,640],[365,780],[325,770],[318,590],[350,460]]]},"1s5vrsh":{"kind":5,"time":30,"from":[0.5,0.52,1.02],"to":[0.5,0.48,1.14],"cloth":[[[0,30],[853,40],[853,420],[690,430],[660,680],[620,690],[600,470],[260,430],[250,700],[150,740],[0,380]],[[480,760],[610,760],[700,900],[780,1120],[600,1160],[330,1115],[390,930]]],"leaf":[[[0,390],[175,400],[170,620],[30,700],[60,1050],[0,1050]],[[690,430],[853,420],[853,740],[790,690],[690,590]],[[800,850],[853,840],[853,1080],[775,1050],[770,940]]],"keep":[[[305,425],[385,430],[445,600],[445,740],[415,820],[345,1000],[330,1110],[290,1100],[280,780],[260,580]],[[470,450],[575,450],[620,600],[615,700],[570,720],[480,720],[450,680],[455,570]]]},"lmx0y3":{"kind":5,"time":30,"from":[0.5,0.42,1.02],"to":[0.48,0.4,1.16],"cloth":[[[0,0],[590,0],[590,760],[545,680],[450,470],[440,370],[350,330],[270,350],[210,640],[260,1040],[0,1080]],[[645,0],[853,0],[853,1000],[720,970],[620,850]],[[430,830],[540,740],[640,910],[853,1080],[853,1260],[700,1210],[560,1240],[340,1200],[290,1100],[380,900]]],"leaf":[[[425,690],[472,690],[470,800],[440,810],[420,750]]],"keep":[[[275,345],[440,375],[470,480],[535,610],[520,660],[460,670],[400,690],[385,770],[340,900],[300,1140],[210,1110],[260,1000],[225,760],[215,640],[235,490]]]},"pi1b48":{"kind":5,"time":30,"from":[0.5,0.55,1.02],"to":[0.5,0.52,1.16],"leaf":[[[10,340],[400,330],[530,410],[620,480],[640,610],[830,640],[840,780],[800,890],[600,730],[470,660],[470,500],[380,500],[340,600],[60,520]]],"cloth":[[[400,770],[530,740],[590,920],[580,1060],[430,1150],[210,1040],[150,870],[280,870],[330,790]],[[340,730],[360,730],[340,790],[320,800]]],"keep":[[[380,490],[460,490],[470,680],[580,710],[570,740],[470,735],[335,735],[335,620],[385,590]]]},"17lpei2":{"kind":5,"time":30,"from":[0.5,0.55,1.03],"to":[0.5,0.58,1.18],"leaf":[[[0,160],[200,80],[430,170],[400,320],[270,530],[0,560]],[[545,100],[720,140],[830,480],[790,430],[620,410],[450,500],[500,330]],[[830,90],[1040,220],[1280,20],[1280,450],[1110,530],[980,520],[880,330]],[[440,745],[505,775],[510,853],[340,853],[400,780]],[[880,740],[960,780],[1040,853],[900,853],[880,800]],[[700,720],[770,730],[750,853],[715,853]]],"cloth":[[[790,740],[860,740],[905,853],[640,853],[670,770]]],"keep":[[[1150,430],[1220,430],[1220,490],[1150,490]],[[480,0],[540,0],[500,300],[440,480],[350,590],[320,560],[410,330]],[[725,0],[790,0],[850,290],[960,540],[900,560],[800,380]],[[550,415],[625,420],[650,520],[700,600],[700,690],[650,770],[620,853],[525,853],[495,790],[485,560]],[[715,430],[790,435],[840,560],[840,660],[790,725],[730,650],[690,700],[640,640],[690,550]],[[0,565],[200,560],[420,600],[400,740],[320,853],[0,853]],[[900,590],[1050,530],[1280,540],[1280,853],[1050,853],[960,750],[870,700]]]},"1rwi1f0":{"kind":5,"time":32,"from":[0.5,0.68,1.02],"to":[0.5,0.42,1.02],"leaf":[[[0,450],[110,560],[290,450],[270,610],[190,740],[0,800]],[[390,470],[500,490],[560,720],[340,720],[350,590]],[[570,460],[740,530],[853,380],[853,680],[740,700],[640,700],[590,600]],[[0,1070],[260,900],[290,950],[120,1230],[0,1280]],[[530,900],[580,930],[780,1130],[790,1280],[640,1280],[560,1090]],[[430,920],[470,915],[465,1000],[435,1000]]],"cloth":[[[420,970],[500,940],[560,1090],[540,1130],[440,1145],[365,1090],[390,1000]]],"keep":[[[770,690],[810,690],[810,720],[770,720]],[[445,165],[500,200],[560,480],[650,730],[600,760],[520,600],[450,330],[385,420],[330,640],[250,770],[180,750],[290,560],[370,260]],[[325,705],[480,725],[520,860],[490,915],[420,880],[385,940],[370,1130],[315,1130],[280,900],[285,790]]]},"1lt2np5":{"from":[0.5,0.45,1.03],"to":[0.5,0.55,1.12],"leaf":[[[0,280],[230,40],[330,120],[445,340],[470,610],[0,640]],[[490,560],[780,570],[1000,350],[1210,330],[1280,380],[1280,640],[490,640]]],"glow":[[[20,510],[85,510],[85,580],[20,580]],[[690,640],[750,640],[750,700],[690,700]]]},"1wy06c5":{"from":[0.5,0.55,1.03],"to":[0.44,0.6,1.14],"leaf":[[[50,0],[450,0],[430,200],[350,170],[100,110]],[[430,180],[620,190],[630,260],[430,210]]],"glow":[[[0,230],[340,230],[440,560],[440,710],[90,710],[0,560]],[[690,460],[910,460],[910,570],[690,570]],[[480,440],[660,370],[660,560],[480,500]]]},"luzxf5":{"kind":1,"from":[0.46,0.6,1.03],"to":[0.52,0.52,1.14],"sky":[[[300,0],[1280,0],[1280,770],[900,770],[330,700]]],"keep":[[[575,270],[690,270],[740,400],[740,700],[880,856],[430,856],[520,690],[525,400]],[[690,610],[870,630],[890,856],[690,856]]]},"15lepi7":{"from":[0.5,0.45,1.03],"to":[0.42,0.42,1.16],"leaf":[[[215,400],[320,390],[325,555],[215,555]],[0.8,[555,190],[765,190],[765,285],[555,285]],[0.8,[840,190],[980,190],[980,265],[840,265]],[0.8,[365,180],[460,180],[460,255],[365,255]]],"glow":[[[335,30],[395,30],[395,110],[335,110]],[[575,110],[650,110],[650,215],[575,215]],[[95,320],[175,320],[175,410],[95,410]]]}};
// ===== 시험 화면 =====
function motKey(id){for(var h=2166136261,i=0;i<id.length;i++){h^=id.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
function MotionTest(o){
 if(document.getElementById('mo'))return;
 var box=document.createElement('div');box.id='mo';
 box.innerHTML='<style>#mo{position:fixed;z-index:50;left:0;top:0;right:0;bottom:0;background:#000;color:#fff;font-size:20px;-webkit-user-select:none;user-select:none}#mo canvas{position:absolute;left:0;top:0;width:100%;height:100%;-webkit-transition:opacity .5s;transition:opacity .5s}#mo .pe{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;pointer-events:none}#mo .pe i{position:absolute;left:0;top:0;border-radius:62% 38% 58% 42%/70% 48% 52% 30%;will-change:transform}#mo .in{position:absolute;left:0;top:0;padding:10px 18px;background:rgba(0,0,0,.6)}#mo .ca{position:absolute;left:32px;bottom:104px;font-size:32px;font-weight:600;text-shadow:0 1px 12px rgba(0,0,0,.8)}#mo .ba{position:absolute;left:0;right:0;bottom:0;height:80px;display:flex;background:rgba(0,0,0,.6)}#mo button{flex:1;height:80px;font:inherit;color:#fff;background:none;border:0}</style><canvas></canvas><div class="pe"></div><div class="in">사진을 불러오는 중</div><div class="ca"></div><div class="ba"><button data-g="-1">이전</button><button data-g="1">다음</button><button data-g="o">원본과 비교</button><button data-g="x">닫기</button></div>';
 document.body.appendChild(box);
 function q(s){return box.querySelector(s)}
 var cv=q('canvas'),SZ=[1024,768,576],lv=0,L=null,ids=o.ids.slice(),cur=-1,seq=0,on=true,ready=false,dead=false,t0=0,last=0,n=0,gap=0,from=0,since=0,opened=Date.now(),P=[],url='',res={};
 function size(){var w=innerWidth,h=innerHeight,k=SZ[lv]/Math.max(w,h);cv.width=Math.round(w*k);cv.height=Math.round(h*k)}
 function say(x){q('.in').textContent=x}
 function end(){if(dead)return;dead=true;if(L)L.free();if(url)URL.revokeObjectURL(url);box.remove();if(window.motionEnd)motionEnd()}
 function petals(v){var e=q('.pe'),i,z,m;e.innerHTML='';P=[];if(v)for(i=0;i<18;i++){m=document.createElement('i');z=7+Math.random()*11;m.style.cssText='width:'+z+'px;height:'+z*.74+'px;background:'+['#f6d9d6','#f3c3c8','#f7ead2','#fbf3ea'][i%4]+';opacity:.85';e.appendChild(m);P.push({e:m,x:Math.random(),y:Math.random(),v:.035+z*.0035,a:Math.random()*6,s:.6+Math.random()})}}
 function go(d){
  if(!ids.length){say('사진이 없습니다');return}
  cur=(cur+d+ids.length)%ids.length;var id=ids[cur],me=++seq;ready=false;cv.style.opacity=0;petals(0);q('.ca').textContent='';say((cur+1)+'/'+ids.length+' 불러오는 중');
  o.get(id).then(function(b){return o.open(b,id)}).then(function(f){
   if(dead||me!==seq){URL.revokeObjectURL(f.url);return}
   var m=new Image();
   m.onload=function(){if(dead||me!==seq){URL.revokeObjectURL(f.url);return}
    if(url)URL.revokeObjectURL(url);url=f.url;
    var x=MOTION[motKey(id)]||{from:[.5,.5,1.02],to:[.5,.5,1.1]};L.set(m,x);m.onload=null;m.src='';petals(x.petals);q('.ca').textContent=o.name(id);
    t0=last=performance.now();since=t0+1000;from=0;n=0;gap=0;ready=true;cv.style.opacity=1};
   m.onerror=function(){say('사진을 열지 못했습니다')};m.src=f.url;
  }).catch(function(e){if(me===seq)say('사진을 받지 못했습니다: '+e.message)});
 }
 function step(now){
  if(dead)return;requestAnimationFrame(step);if(!ready||now-last<30)return;
  var dt=now-last,t=(now-t0)/1000,W=innerWidth,H=innerHeight;last=now;
  L.move(on);L.draw(t);
  q('.pe').style.display=on?'':'none';
  P.forEach(function(p){p.y+=p.v*Math.min(.1,dt/1000);if(p.y>1.04){p.y=-.04;p.x=Math.random()}p.e.style.transform='translate('+(p.x+Math.sin(t*p.s+p.a)*.018)*W+'px,'+p.y*H+'px) rotate('+Math.sin(t*p.s*1.3+p.a)*80+'deg) rotateX('+t*70*p.s+'deg)'});
  // 처음 1초는 빼고 3초씩 잰다
  if(now<since)return;
  if(!from){from=now;n=0;gap=0;return}
  n++;gap=Math.max(gap,dt);
  if(now-from>=3000){var f=Math.round(n*1000/(now-from));res[cur]=f;var k=Object.keys(res).map(function(i){return res[i]});
   say('버전 '+o.version+' · '+(cur+1)+'/'+ids.length+' · 초당 '+f+'장 · 가장 긴 멈춤 '+(gap/1000).toFixed(2)+'초 · 선명도 '+SZ[lv]+' · 지금까지 최저 '+Math.min.apply(0,k)+'장');
   from=0;
   if(f<22&&lv<SZ.length-1&&on){lv++;res={};size();since=now+1000}}
  if(Date.now()-opened>600000)end(); // 10분 뒤에는 대시보드로 돌아간다
 }
 ['touchstart','touchend','mousedown','mouseup','pointerdown','pointerup'].forEach(function(e){box.addEventListener(e,function(x){x.stopPropagation()})});
 box.addEventListener('click',function(e){e.stopPropagation();var b=e.target.closest('button');if(!b)return;var g=b.getAttribute('data-g');
  if(g==='x')end();else if(g==='o'){on=!on;b.textContent=on?'원본과 비교':'다시 움직이기'}else if(L)go(+g)});
 size();try{L=Live(cv)}catch(e){say('움직임을 만들지 못했습니다: '+e.message);return}
 if(!L){say('이 기기에서는 움직임(WebGL)을 쓸 수 없습니다');return}
 cv.addEventListener('webglcontextlost',function(){if(!dead){ready=false;say('메모리가 모자라 멈췄습니다. 닫기를 누르세요')}});
 go(1);requestAnimationFrame(step);
}
