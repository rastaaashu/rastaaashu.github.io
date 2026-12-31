import * as THREE from 'three';
import {makeSashi,makeMoshi} from './characters.js';
import {PHOTOS} from './photos.js?2';
const $=s=>document.querySelector(s),B=document.body,Q=new URLSearchParams(location.search).get('t'),MID=Q?Date.now()+Q*1000:Date.UTC(2027,0,1),R=Math.random;
const GAME=['tree','silly','market','bite','grad','cheek','hall','kiss'];
const LETTER=[
 {t:['This is the year we got together'],p:['hall2','market','tree']},
 {t:['I appreciate you so, so much'],p:['cheek','VIDEO']},
 {t:["I'm sorry for being sick",'and that we have to celebrate New Year bed rotting'],p:['pout']},
 {t:["But it's the best way I'd ever spend any New Year",'Counting down, just the two of us'],p:['laugh','bed']},
 {t:['Everyone else we know here is temporary','Me and you will be there for each other through thick and thin'],p:['grad','kiss']},
 {t:['Just like family does','Because you are my family'],p:['sashi']}];
let stage='load',T=0;const go=s=>{stage=s;B.dataset.stage=s};
/* sound: every cloud is the next note of Auld Lang Syne */
const N=[60,65,65,65,69,67,65,67,69,65,65,69,72,74,74,72,69,69,65,67,65,67,69,65,62,62,60,65],
 D=[1,1.5,.5,1,1,1.5,.5,1,1,1.5,.5,1,1,3,1,1.5,.5,1,1,1.5,.5,1,1,1.5,.5,1,1,3],
 N2=[74,72,69,69,65,67,65,67,74,72,69,69,72,74,74,72,69,69,65,67,65,67,69,65,62,62,60,65];
let ac,out,wet,muted=false,loopT;
function audio(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();ac.resume();out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);
 const d=ac.createDelay(1),f=ac.createGain();wet=ac.createGain();d.delayTime.value=.27;f.gain.value=.33;wet.gain.value=.3;out.connect(d);d.connect(f);f.connect(d);d.connect(wet);wet.connect(ac.destination)}
function note(m,at=0,v=.3,len=1.6){if(!ac)return;const t=ac.currentTime+at,f=440*2**((m-69)/12);[[1,1],[3.01,.18],[5.4,.06]].forEach(([k,a])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len/k**.4);o.connect(g).connect(out);o.start(t);o.stop(t+len+.1)})}
function boom(v=.16){if(!ac||muted)return;const t=ac.currentTime,L=ac.sampleRate*.7|0,b=ac.createBuffer(1,L,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<L;i++)d[i]=(R()*2-1)*(1-i/L)**3;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=500+R()*500;g.gain.value=v;s.connect(f).connect(g).connect(out);s.start(t)}
let songOn=false;function song(){clearTimeout(loopT);if(!ac)return;songOn=true;const q=.52;let t=.1;const play=n=>n.forEach((m,i)=>{note(m+12,t,.17,2);if(D[i]>=1.5){note(m<60?m:m-12,t,.1,2.6);note(m-12+(i%2?4:0),t+q*.5,.05,2)}t+=D[i]*q});play(N);play(N2);loopT=setTimeout(song,(t+1.5)*1000)}
$('#mute').onclick=()=>{muted=!muted;$('#mute').classList.toggle('off',muted);if(ac){out.gain.value=muted?0:.5;wet.gain.value=muted?0:.3}};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
/* scene */
const rn=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});let dpr=Math.min(devicePixelRatio||1,1.8);
rn.toneMapping=THREE.ACESFilmicToneMapping;rn.toneMappingExposure=1.12;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,220);sc.fog=new THREE.Fog(0x1a1a55,22,70);
sc.add(new THREE.HemisphereLight(0xaab8ff,0x4a2a55,1.5));const key=new THREE.DirectionalLight(0xffdfb8,2.6);key.position.set(-3,5,8);sc.add(key);const rim=new THREE.DirectionalLight(0x6f86ff,2.2);rim.position.set(4,4,-6);sc.add(rim);
const sky=new THREE.Mesh(new THREE.SphereGeometry(150,32,24),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{h:{value:0},t:{value:0}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform float h,t;float r(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){float y=p.y*.5+.5;vec3 a=mix(vec3(.36,.16,.40),vec3(.13,.10,.36),smoothstep(.44,.62,y));a=mix(a,vec3(.025,.03,.13),smoothstep(.55,.95,y));vec3 b=mix(vec3(.17,.10,.40),vec3(.02,.025,.12),smoothstep(.35,.8,y));vec3 c=mix(a,b,h);
 float w=sin(p.x*5.+t*.12+sin(p.x*9.-t*.1)*.5)*.05;float au=exp(-pow((y-.66-w)*13.,2.))*h;c+=au*mix(vec3(.05,.42,.36),vec3(.5,.14,.45),.5+.5*sin(p.x*4.+t*.2))*.55;
 vec3 g=floor(p*95.);float s=r(g);vec3 f=fract(p*95.)-.5;c+=step(.9875,s)*smoothstep(.42,.0,length(f))*(.55+.45*sin(t*2.+s*900.))*smoothstep(.45,.6,y);gl_FragColor=vec4(c,1.);}`}));sc.add(sky);
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:1,...o}),bas=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const GT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffff88');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const glow=(p,c,s,x,y,z,o=.6)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color:c,transparent:true,opacity:o,blending:2,depthWrite:false,fog:false}));m.scale.setScalar(s);m.position.set(x,y,z);p.add(m);return m};
/* Belfast City Hall, lit blue like in the photos */
const hall=new THREE.Group();hall.position.set(0,-.4,-17);sc.add(hall);{
 const st=std(0x6a62b8,{emissive:0x1a1c70,emissiveIntensity:.8}),bl=bas(0x2c5bff),wn=bas(0xffb45e),pk=bas(0xd86bff),gr=std(0x3f8f86,{emissive:0x12365e,emissiveIntensity:.9}),bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
 add(hall,bx(24,4.6,3),st,0,2.3);add(hall,bx(24.6,.3,3.4),pk,0,4.75);add(hall,bx(24.4,.18,3.3),bl,0,2);
 for(let i=-7;i<=7;i++){add(hall,bx(.28,2.5,.2),bl,i*1.55,3.35,1.6);if(i<7){add(hall,bx(.62,1.3,.1),wn,i*1.55+.77,3.1,1.56);add(hall,new THREE.CircleGeometry(.31,16),wn,i*1.55+.77,3.75,1.62);add(hall,bx(.5,.8,.1),wn,i*1.55+.77,1.1,1.56)}}
 add(hall,bx(5,1,3.6),st,0,5.1);
 const tw=(x,s)=>{const g=new THREE.Group();g.position.set(x,4.8,0);g.scale.setScalar(s);hall.add(g);add(g,new THREE.CylinderGeometry(1.5,1.6,2.2,20),st,0,1.1);for(let i=0;i<12;i++){const a=i/12*6.283;add(g,bx(.17,1.8,.17),i%2?bl:wn,Math.cos(a)*1.62,1.2,Math.sin(a)*1.62)}add(g,new THREE.TorusGeometry(1.62,.1,6,24),pk,0,2.25).rotation.x=1.57;const d=add(g,new THREE.SphereGeometry(1.55,24,14,0,6.3,0,1.57),gr,0,2.25);d.scale.y=1.25;add(g,new THREE.CylinderGeometry(.28,.34,.7,10),wn,0,4.45);add(g,new THREE.ConeGeometry(.36,.7,10),gr,0,5.1);glow(g,0xffb45e,2.6,0,4.5,.5)};
 tw(0,1.75);tw(-11,.72);tw(11,.72);glow(hall,0x3b62ff,26,0,3,-1,.35)}
const snowM=std(0xe9ecff,{emissive:0x2a2f70,emissiveIntensity:.35}),land=new THREE.Group();sc.add(land);{const g=add(land,new THREE.SphereGeometry(30,48,24),snowM,0,-30,-3);g.scale.set(1,1,.8);
 const pine=std(0x1d4a4a,{emissive:0x0b1c33});for(let i=0;i<24;i++){const x=(R()-.5)*26,z=-5-R()*7;if(Math.abs(x)<2.2)continue;const t=new THREE.Group();t.position.set(x,-(x*x)/62-.35,z);t.scale.setScalar(.5+R()*.6);land.add(t);for(let k=0;k<3;k++){add(t,new THREE.ConeGeometry(1-.24*k,1.3,9),pine,0,.8+k*.72);add(t,new THREE.ConeGeometry(.62-.18*k,.5,9),snowM,0,1.23+k*.72)}for(let k=0;k<5;k++)glow(t,[0xffd27a,0xff5a6e,0x7fb2ff][k%3],.42,Math.sin(k*2.4)*(.85-k*.1),.7+k*.33,.55,.95)}}
/* clouds */
function cloudGeo(n=7,w=.62){const P=[],M=[],I=[];let o=0;for(let i=0;i<n;i++){const a=i/(n-1)*2-1,r=.3+.17*(1-a*a)+R()*.06,g=new THREE.SphereGeometry(r,14,10),p=g.attributes.position,q=g.attributes.normal;for(let k=0;k<p.count;k++){P.push(p.getX(k)+a*w,p.getY(k)*.72-.24,p.getZ(k)+(i%2?.12:-.1));M.push(q.getX(k),q.getY(k),q.getZ(k))}for(const v of g.index.array)I.push(v+o);o+=p.count}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(M,3));G.setIndex(I);return G}
const CG=[cloudGeo(),cloudGeo(),cloudGeo()],GAP=2.35,TOP=28*GAP,cl=[];
for(let i=1;i<=28;i++){const last=i==28,m=new THREE.Mesh(CG[i%3],std(0xdfe3ff,{emissive:0x343a8c,emissiveIntensity:.5}));const bx=last?0:Math.sin(i*2.1)*1.35;m.position.set(bx,i*GAP,last?-.25:-.62);if(last)m.scale.set(2.7,1.5,1.8);sc.add(m);cl.push({m,i,bx,sway:!last&&i>7&&i%3==0?.75:0,lit:0,sq:0,hw:last?1.9:.98})}
/* the moon is the clock */
const moon=new THREE.Group();moon.position.set(0,TOP+3.3,-7);sc.add(moon);glow(moon,0xffd9a0,17,0,0,-.4,.5);
{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.translate(512,512);const g=x.createRadialGradient(-120,-140,60,0,0,512);g.addColorStop(0,'#fffaf0');g.addColorStop(.75,'#ffeac4');g.addColorStop(1,'#f5cd92');x.fillStyle=g;x.beginPath();x.arc(0,0,508,0,7);x.fill();x.fillStyle='#e9bd8240';[[180,-220,70],[-250,120,95],[90,260,60],[-120,-290,40],[290,90,46]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});
 const t=new THREE.CanvasTexture(c);t.colorSpace='srgb';add(moon,new THREE.CircleGeometry(4,64),bas(0xffffff,{map:t,fog:false,toneMapped:false}));document.fonts.load('92px Caprasimo').catch(()=>{}).then(()=>{x.fillStyle='#2a1c3d';x.textAlign='center';x.textBaseline='middle';x.font='92px Caprasimo,Georgia';for(let i=1;i<=12;i++){const a=i/12*6.2832;x.fillText(i,Math.sin(a)*405,-Math.cos(a)*405+6)}t.needsUpdate=true})}
const hand=(w,l,c)=>{const g=new THREE.Group(),m=add(g,new THREE.CapsuleGeometry(w,l,4,10),bas(c,{fog:false}),0,l/2,.06);m.scale.z=.1;moon.add(g);return g},H1=hand(.13,1.6,0x2a1c3d),H2=hand(.09,2.5,0xd9152f);
/* the kids */
const sa=makeSashi(THREE),mo=makeMoshi(THREE);sa.group.scale.setScalar(.78);mo.group.scale.setScalar(.74);sc.add(sa.group,mo.group);mo.group.position.set(.72,TOP,.1);
let sSt='wave',mSt='idle';
/* snow */
const snow=(()=>{const n=520,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=R()*16-8;p[i*3+1]=R()*18;p[i*3+2]=R()*14-8}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const s=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},cy:{value:0},d:{value:1}},vertexShader:'uniform float t,cy,d;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*(.5+fract(p.x*7.)*.5)-cy,18.)+cy-9.;p.x+=sin(t*.6+p.z*3.)*.35;vec4 m=modelViewMatrix*vec4(p,1.);a=smoothstep(2.,6.,-m.z);gl_PointSize=d*(26.+fract(p.z*9.)*34.)/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float a;void main(){float l=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.98,.95,smoothstep(.5,.1,l)*.85*a);}'}));s.frustumCulled=false;sc.add(s);return s})();
/* fireworks */
const FN=5200,fp=new Float32Array(FN*3),fc=new Float32Array(FN*3),fv=new Float32Array(FN*3),fl=new Float32Array(FN),fm=new Float32Array(FN).fill(1),fg=new Float32Array(FN);let fi=0;
const FG=new THREE.BufferGeometry();FG.setAttribute('position',new THREE.BufferAttribute(fp,3));FG.setAttribute('color',new THREE.BufferAttribute(fc,3));FG.setAttribute('l',new THREE.BufferAttribute(fl,1));
const FM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:2,uniforms:{d:{value:1}},vertexShader:'attribute vec3 color;attribute float l;varying vec3 c;varying float a;uniform float d;void main(){c=color;a=l;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=l<=0.?0.:d*(60.+90.*l)/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 c;varying float a;void main(){float l=length(gl_PointCoord-.5);float k=smoothstep(.5,0.,l);gl_FragColor=vec4(c*k+vec3(k*k*k*.7),k*min(1.,a*1.6));}'});
const FP=new THREE.Points(FG,FM);FP.frustumCulled=false;sc.add(FP);
const COL=[[1,.72,.3],[1,.2,.28],[.35,.5,1],[1,.45,.8],[1,.95,.85],[.4,1,.8]];
function part(x,y,z,vx,vy,vz,c,life,g=1.6){const i=fi=(fi+1)%FN;fp[i*3]=x;fp[i*3+1]=y;fp[i*3+2]=z;fv[i*3]=vx;fv[i*3+1]=vy;fv[i*3+2]=vz;fc[i*3]=c[0];fc[i*3+1]=c[1];fc[i*3+2]=c[2];fl[i]=1;fm[i]=life;fg[i]=g}
const shells=[];
function burst(x,y,z,heart=R()<.4,sz=1){const c=COL[R()*6|0],c2=COL[R()*6|0],n=heart?150:210;for(let i=0;i<n;i++){let a,b,k;if(heart){const t=i/n*6.283,s=.2*sz*(i%3==0?.82:1);a=16*Math.sin(t)**3*s;b=(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*s;k=(R()-.5)*.5}else{const u=R()*2-1,t=R()*6.283,s=(2.6+R()*1.1)*sz,q=Math.sqrt(1-u*u);a=q*Math.cos(t)*s;b=u*s;k=q*Math.sin(t)*s}part(x,y,z,a,b,k,heart?[1,.22,.35]:i%3?c:c2,1.5+R()*.9,.9)}boom()}
const rocket=(x,y,heart,z=-5)=>shells.push({x:x+(R()-.5),y:y-8,z,ty:y,h:heart});
const spark=(x,y,z,n=14,c=COL[0])=>{for(let i=0;i<n;i++){const a=R()*6.283,s=1+R()*1.6;part(x,y,z,Math.cos(a)*s,Math.abs(Math.sin(a))*s+.4,(R()-.5)*s,c,.5+R()*.4,3)}};
let showUntil=0,nextR=0;const show=s=>{showUntil=Math.max(showUntil,T+s)};
/* love shower: 3D hearts and our photos falling from the sky */
const ASP={tree:.75,hall:.75,hall2:.75,kiss:.75,sashi:.75,market:1.333,grad:1.333,cheek:1.33,silly:1.33,bite:1.33,pout:1.33,bed:1.33,laugh:.75};
const HN=150,hs=new THREE.Shape();hs.moveTo(0,-.5);hs.bezierCurveTo(-.9,.1,-.55,.75,0,.32);hs.bezierCurveTo(.55,.75,.9,.1,0,-.5);
const HG=new THREE.ExtrudeGeometry(hs,{depth:.16,bevelEnabled:true,bevelSize:.09,bevelThickness:.1,bevelSegments:3,curveSegments:9});HG.center();
const HM=new THREE.InstancedMesh(HG,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.25,metalness:.1,emissive:0x550012}),HN),hd3=[],dm=new THREE.Object3D();HM.frustumCulled=false;sc.add(HM);
for(let i=0;i<HN;i++){hd3.push({x:(R()-.5)*7,y:-99,z:R()*7-4,s:.1+R()*.22,v:1.4+R()*1.6,a:R()*6,b:.8+R()*2,on:0});HM.setColorAt(i,new THREE.Color([0xe0142f,0xff5c86,0xffa3bd,0xc80d35,0xfff0e0][i%5]))}
const tl=new THREE.TextureLoader(),fall=[];let loveUntil=0;
const love=s=>{loveUntil=Math.max(loveUntil,T+s);if(!fall.length)[...GAME,'sashi','hall2','pout','laugh'].forEach((k,i)=>{const t=tl.load(`img/${k}.webp`);t.colorSpace='srgb';const r=ASP[k],h=r<1?.95:.7,g=new THREE.Group();add(g,new THREE.PlaneGeometry(h*r+.1,h+.2),bas(0xfff4e2,{side:2,toneMapped:false}),0,-.04,0);add(g,new THREE.PlaneGeometry(h*r,h),bas(0xffffff,{map:t,toneMapped:false}),0,0,.012);g.visible=false;sc.add(g);fall.push({g,x:((i*.37)%1-.5)*4.4,z:-1.5-R()*2.5,v:1+R()*.6,a:R()*6,on:0,w:i*.5})})};
function loveStep(dt){const y0=cam.position.y,on=T<loveUntil;for(let i=0;i<HN;i++){const h=hd3[i];if(h.on){h.y-=h.v*dt;h.a+=h.b*dt;if(h.y<y0-7){h.on=0;h.y=-99}}else if(on&&R()<dt*1.1){h.on=1;h.y=y0+5.5+R()*3}dm.position.set(h.x+Math.sin(h.a*.7)*.3,h.y,h.z);dm.rotation.set(Math.sin(h.a)*.5,h.a,Math.sin(h.a*.6)*.5);dm.scale.setScalar(h.s);dm.updateMatrix();HM.setMatrixAt(i,dm.matrix)}HM.instanceMatrix.needsUpdate=true;
 for(const f of fall){if(f.on){f.y-=f.v*dt;f.a+=dt;f.g.position.set(f.x+Math.sin(f.a*1.1)*.5,f.y,f.z);f.g.rotation.set(Math.sin(f.a*1.3)*.35,Math.sin(f.a*.9)*.5,Math.sin(f.a*1.1)*.35);if(f.y<y0-7){f.on=0;f.g.visible=false;f.w=R()*2}}else if(on&&(f.w-=dt)<0){f.on=1;f.y=y0+6;f.g.visible=true}}}
/* photos to collect */
const ph=[];GAME.forEach((k,j)=>{const c=cl[2+j*3],g=new THREE.Group(),r=ASP[k],h=r<1?.95:.72,w=h*r;add(g,new THREE.PlaneGeometry(w+.13,h+.26),bas(0xfff4e2,{side:2,toneMapped:false}),0,-.05,0);const t=tl.load(`img/${k}.webp`);t.colorSpace='srgb';add(g,new THREE.PlaneGeometry(w,h),bas(0xffffff,{map:t,toneMapped:false}),0,0,.015);glow(g,0xffc46b,2.7,0,0,-.1,.6);g.position.set(j%2?1.15:-1.15,c.i*GAP+1.75,.25);sc.add(g);ph.push({g,k,got:false});$('#slots').append(document.createElement('i'))});
for(let i=0;i<12;i++)$('#ticks').insertAdjacentHTML('beforeend',`<path d="M0-41V-35" stroke="#2a1c3d" stroke-width="${i%3?2.5:4.5}" stroke-linecap="round" transform="rotate(${i*30})"/>`);
/* game */
const G=-21,VJ=11.4,P={x:0,y:0,vy:0,tx:0,last:0,res:0};let prog=0,lastProg=-1;
const setClock=()=>{if(prog===lastProg)return;lastProg=prog;$('#hh').style.transform=`rotate(${330+prog*30}deg)`;$('#mh').style.transform=`rotate(${prog*360}deg)`};
function start(){audio();P.x=P.tx=0;P.y=0;P.vy=VJ;P.last=0;go('game');note(60,0,.2);$('#how').classList.add('on');setTimeout(()=>$('#how').classList.remove('on'),4200)}
function land1(c){P.y=c.m.position.y+.12;P.vy=VJ;c.sq=1;c.lit=1;note(N[c.i-1]+12,0,.34,2);note(N[c.i-1],0,.12,2);spark(P.x,P.y,.3,10,COL[c.i%6]);if(c.i>P.last){P.last=c.i;prog=c.i/28}if(c.i==28)win()}
function win(){P.vy=0;prog=1;setClock();go('hug');sSt=mSt='hug';for(let i=0;i<4;i++)setTimeout(()=>rocket((i-1.5)*1.3,TOP+4.5+R()*2,i%2==0),i*230);show(9);love(10);
 setTimeout(()=>{$('#wish').innerHTML=['Happy','New Year,','Sammy'].map((w,i)=>`<span style="animation-delay:${i*.28}s">${w}</span>`).join('<br>');go('win');if(!songOn)song()},1500)}
function collect(q,j){q.got=true;q.g.visible=false;const s=$('#slots').children[j];spark(q.g.position.x,q.g.position.y,.3,30,COL[1]);[0,4,7].forEach((n,i)=>note(77+n,i*.07,.12,1.2));const d=document.createElement('div');d.className='print';d.innerHTML=`<img src="img/${q.k}.webp" alt="">`;$('#pop').replaceChildren(d);setTimeout(()=>{s.style.backgroundImage=`url(img/${q.k}.webp)`;s.classList.add('got')},1300);setTimeout(()=>d.remove(),1800)}
function step(dt){P.x+=(P.tx-P.x)*Math.min(1,dt*13);
 if(P.res>0){P.res-=dt;const c=P.last?cl[P.last-1]:null,ty=(c?c.m.position.y:0)+1.6,tx=c?c.m.position.x:0;P.y+=(ty-P.y)*Math.min(1,dt*6);P.x+=(tx-P.x)*Math.min(1,dt*7);P.tx=P.x;spark(P.x,P.y,.2,1,COL[4]);sSt='fall';if(P.res<=0)P.vy=0;return}
 const oy=P.y;P.vy=Math.max(P.vy+G*dt,-13);P.y+=P.vy*dt;sSt=P.vy>-4?'jump':'fall';
 if(P.vy<0){for(const c of cl){const y=c.m.position.y+.12;if(oy>=y-.05&&P.y<=y&&Math.abs(P.x-c.m.position.x)<c.hw){land1(c);break}}
  if(P.last==0&&P.y<=0){P.y=0;P.vy=VJ;note(60,0,.15)}else if(P.last&&P.y<cl[P.last-1].m.position.y-5)P.res=.85}
 if(stage=='game')ph.forEach((q,j)=>{if(!q.got&&Math.abs(P.x-q.g.position.x)<.98&&Math.abs(P.y+.75-q.g.position.y)<1.15)collect(q,j)})}
/* input */
let px=null;const hw=2.4,K={};
addEventListener('pointerdown',e=>{px=e.clientX;if(['win','end','intro'].includes(stage)&&!e.target.closest('button')){const v=new THREE.Vector3(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize(),k=(-4-cam.position.z)/v.z;burst(cam.position.x+v.x*k,cam.position.y+v.y*k,-4,undefined,.75)}});
addEventListener('pointermove',e=>{if(stage!='game')return;if(e.pointerType=='mouse')P.tx=(e.clientX/innerWidth*2-1)*hw*Math.max(1,cam.aspect);else if(px!=null){P.tx+=(e.clientX-px)/innerWidth*hw*2.9;px=e.clientX}P.tx=Math.max(-2.15,Math.min(2.15,P.tx))});
addEventListener('pointerup',()=>px=null);addEventListener('pointercancel',()=>px=null);addEventListener('keydown',e=>K[e.key]=1);addEventListener('keyup',e=>K[e.key]=0);addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('#gal'))e.preventDefault()},{passive:false});
/* letter */
let li=-1,zi=5;LETTER.forEach(()=>$('#dots').append(document.createElement('i')));
function letter(i){li=i;if(i>=LETTER.length){gallery();return}go('letter');const L=LETTER[i],el=$('#line');el.classList.remove('in');el.innerHTML='<div>'+L.t.map((x,k)=>`<b style="animation-delay:${k*.7}s;${k?'color:var(--gold);margin-top:.35em':''}">${x}</b>`).join('')+'</div>';void el.offsetWidth;el.classList.add('in');[...$('#dots').children].forEach((d,k)=>d.classList.toggle('on',k==i));if(i==1||i==5)love(5);
 const W=Math.min(innerWidth-44,560),box=$('#prints'),H=box.clientHeight||320,n=L.p.length;box.replaceChildren(...L.p.map((k,j)=>{const v=k=='VIDEO',a=v?.566:ASP[k],tall=a<1,d=document.createElement('div');d.className='print';let h=H*(n==1?.96:n==2?.82:.74)*(tall?1:.72),w=h*a;const mw=W*(n==1?1:tall?.6:.84);if(w>mw){w=mw;h=w/a}d.style.cssText=`width:${w}px;height:${h}px;--i:${j};--r:${n==1?-2:[-7,6,-2][j]}deg;--x:${n==1?0:n==2?[-W*.17,W*.17][j]:[-W*.2,W*.1,W*.2][j]}px;--y:${n==1?0:n==2?[-H*.07,H*.07][j]:[-H*.1,-H*.02,H*.1][j]}px`;d.innerHTML=v?'<video src="img/dinner.mp4" autoplay muted loop playsinline></video>':`<img src="img/${k}.webp" alt="">`;const vd=d.querySelector('video');if(vd){vd.muted=true;vd.play?.().catch(()=>{})}d.onclick=()=>{d.style.zIndex=++zi};return d}))}
/* 2026 gallery */
let galD=false;function gallery(){go('gallery');if(galD)return;galD=true;const g=$('#grid'),hs=[0,0],cols=[0,1].map(()=>{const c=document.createElement('div');g.append(c);return c});
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{root:$('#gal')});
 PHOTOS.forEach(([s,w,h],i)=>{const c=hs[0]<=hs[1]?0:1,d=document.createElement('figure');hs[c]+=h/w;d.style.setProperty('--r',((i*37)%7-3)*.55+'deg');d.innerHTML=s.endsWith('mp4')?`<video src="${s}" style="aspect-ratio:${w}/${h}" autoplay muted loop playsinline></video>`:`<img src="${s}" loading="lazy" style="aspect-ratio:${w}/${h}" alt="">`;d.onclick=()=>{$('#big').innerHTML=d.innerHTML;$('#big').classList.add('on')};cols[c].append(d);io.observe(d)})}
$('#big').onclick=()=>{$('#big').classList.remove('on');$('#big').innerHTML=''};
$('#play').onclick=start;$('#open').onclick=()=>letter(0);$('#next').onclick=()=>letter(li+1);$('#gnext').onclick=()=>{go('end');sSt=mSt='hug';show(4);love(6)};
/* all of the new years */
let holding=0,yr=2027,hv=0;const hb=$('#hold'),hd=e=>{e.preventDefault();audio();holding=1;hb.classList.add('on')},hu=()=>{holding=0;hb.classList.remove('on')};hb.addEventListener('pointerdown',hd);addEventListener('pointerup',hu);addEventListener('pointercancel',hu);addEventListener('blur',hu);hb.addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter')hd(e)});hb.addEventListener('keyup',hu);
function years(dt){hv+=((holding?1:0)-hv)*Math.min(1,dt*2);if(!holding||yr>=2100)return;const o=yr|0;yr=Math.min(2100,yr+dt*(1.6+hv*11));if((yr|0)==o)return;const y=yr|0,e=$('#year');hb.style.setProperty('--p',(yr-2027)/73);const a=Math.min(1,(yr-2027)/60);sa.setAge?.(a);mo.setAge?.(a);if(y%3==0)rocket((R()-.5)*4.4,TOP+4.2+R()*2.4,y%2==0);note([65,69,72,77][y%4]+12,0,.09,.8);
 if(y>=2100){e.textContent='Every one';e.classList.add('far');hb.querySelector('span').textContent='Me and you';for(let i=0;i<9;i++)setTimeout(()=>rocket((R()-.5)*4.6,TOP+3.5+R()*3,true),i*180);show(14);love(30);hu()}else e.textContent=y}
/* real midnight, wherever she is on the page */
let was=Date.now()>=MID,lastS=99;const pad=n=>String(n).padStart(2,'0');
function clock(){const l=MID-Date.now(),m=$('#mid');if(l>0){const s=Math.ceil(l/1e3);$('#count').textContent=s>=3600?`${s/3600|0}:${pad((s/60|0)%60)}:${pad(s%60)}`:`${s/60|0}:${pad(s%60)}`;if(s<=10&&s!=lastS){lastS=s;m.className='on ten';m.innerHTML=`<b>${s}</b>`;note(s==1?84:72,0,.4,1.2);burst((R()-.5)*3,cam.position.y+(R()-.3)*3,-4,true,.7)}return}
 if(!was){was=true;m.className='on';m.innerHTML='<p><span>Happy</span><br><span style="animation-delay:.25s">New Year,</span><br><span style="animation-delay:.5s">Sammy</span></p>';show(22);love(24);for(let i=0;i<12;i++)setTimeout(()=>rocket((R()-.5)*4.6,cam.position.y+R()*4,i%2==0),i*200);if(!songOn&&stage!='game')song();setTimeout(()=>m.className='',9000)}
 if($('#count').textContent!=='2027'){$('#count').textContent='2027';$('#hi').textContent='Happy New Year, Sammy';$('#hi').classList.add('long');$('#lead').textContent='Help Sashi get to Moshi'}}
/* loop */
const cp=new THREE.Vector3(0,2.1,9),ct=new THREE.Vector3(0,1.6,0),gp=cp.clone(),gt=ct.clone();
function size(){const w=innerWidth,h=innerHeight;rn.setPixelRatio(dpr);rn.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();snow.material.uniforms.d.value=FM.uniforms.d.value=dpr*h/844*.9}addEventListener('resize',size);size();
const dist=x=>x/(Math.tan(cam.fov*Math.PI/360)*Math.min(cam.aspect,.8));
let pt=performance.now(),slow=0,fr=0;
function frame(now){requestAnimationFrame(frame);let el=Math.min(.25,(now-pt)/1e3);const dt=Math.min(.04,el);if(fr++>60&&now-pt>30&&now-pt<200){if(++slow>50&&dpr>1){dpr=Math.max(1,dpr-.35);slow=0;size()}}else slow=Math.max(0,slow-.3);pt=now;T+=el;
 if(stage=='game'){if(K.ArrowLeft||K.a)P.tx=Math.max(-2.15,P.tx-el*5);if(K.ArrowRight||K.d)P.tx=Math.min(2.15,P.tx+el*5);while(el>0&&stage=='game'){step(Math.min(el,.02));el-=.02}setClock();if(stage=='game')mSt=P.last>22?'wave':'idle'}
 for(const c of cl){if(c.sway)c.m.position.x=c.bx*.55+Math.sin(T*.9+c.i)*c.sway;c.sq=Math.max(0,c.sq-dt*3.2);const s=Math.sin(c.sq*Math.PI)*.22;c.m.position.y=c.i*GAP-s*.9;if(c.i<28)c.m.scale.set(1.12+s,1.12-s,1.12);if(c.lit){c.lit+=(.45-c.lit)*dt*2;c.m.material.emissive.setRGB(.25+c.lit*.75,.22+c.lit*.4,.4)}c.m.visible=stage!='intro'&&Math.abs(c.m.position.y-cp.y)<12}
 for(const q of ph)if(!q.got){q.g.visible=Math.abs(q.g.position.y-cp.y)<12;q.g.rotation.y=Math.sin(T*1.4+q.g.position.y)*.35;q.g.rotation.z=Math.sin(T+q.g.position.y)*.08}
 const top=!['intro','load','game'].includes(stage);
 if(top){P.x+=(-.5-P.x)*Math.min(1,dt*3.2);P.y+=(TOP+.12-P.y)*Math.min(1,dt*9);mo.group.position.x+=(.5-mo.group.position.x)*Math.min(1,dt*3)}
 const sr=top?.5:stage=='game'?Math.max(-.7,Math.min(.7,(P.tx-P.x)*1.2)):0;sa.group.rotation.y+=(sr-sa.group.rotation.y)*Math.min(1,dt*7);sa.group.rotation.z+=((stage=='game'&&P.res>0?Math.sin(T*9)*.3:0)-sa.group.rotation.z)*dt*8;sa.group.position.set(P.x,P.y,.1);mo.group.rotation.y+=((top?-.5:-.25)-mo.group.rotation.y)*dt*4;mo.group.position.y=TOP+.12;
 sa.update(T,sSt);mo.group.visible=P.y>TOP-14||top;if(mo.group.visible)mo.update(T+1.3,mSt);
 H1.rotation.z=-(330+prog*30)*Math.PI/180;H2.rotation.z=-prog*6.2832;
 if(stage=='game'){gp.set(P.x*.12,Math.max(P.y+1.5,1.8),dist(2.55));gt.set(P.x*.12,gp.y+.1,0)}
 else if(stage=='letter'||stage=='gallery'){gp.set(0,TOP+3.3,dist(2.3));gt.set(0,TOP+3.3,0)}
 else if(top){const e=stage=='end';gp.set(Math.sin(T*.25)*.5,TOP+(e?1.75:2.3),dist(e?1.9:2.1));gt.set(0,TOP+(e?1.55:1.9),0)}
 else{gp.set(Math.sin(T*.3)*.3,1.7,dist(1.75));gt.set(0,1.45,0)}
 const k=1-Math.exp(-dt*(stage=='game'?6:2));cp.lerp(gp,k);ct.lerp(gt,k);cam.position.copy(cp);cam.lookAt(ct);sky.position.copy(cp);
 const U=sky.material.uniforms;U.t.value=T;U.h.value=Math.min(1,cp.y/30);snow.material.uniforms.t.value=T;snow.material.uniforms.cy.value=cp.y;
 if(stage=='end')years(dt);loveStep(dt);
 if(T>nextR&&(T<showUntil||stage=='end'||stage=='win')){nextR=T+(T<showUntil?.42:1.5)+R()*.4;rocket((R()-.5)*4.6,cam.position.y+1+R()*2.8)}
 for(let i=shells.length;i--;){const s=shells[i];s.y+=(s.ty-s.y)*dt*3+dt*3;part(s.x+(R()-.5)*.06,s.y,s.z,0,-.6,0,COL[0],.5,.5);if(s.y>=s.ty-.3){shells.splice(i,1);burst(s.x,s.y,s.z,s.h)}}
 for(let i=0;i<FN;i++)if(fl[i]>0){fl[i]-=dt/fm[i];const j=i*3,d=1-dt*1.25;fv[j]*=d;fv[j+1]=fv[j+1]*d-fg[i]*dt;fv[j+2]*=d;fp[j]+=fv[j]*dt;fp[j+1]+=fv[j+1]*dt;fp[j+2]+=fv[j+2]*dt}
 for(const a in FG.attributes)FG.attributes[a].needsUpdate=true;
 hall.visible=land.visible=cp.y<32;moon.visible=cp.y>TOP-16;rn.render(sc,cam)}
clock();setInterval(clock,100);requestAnimationFrame(frame);go('intro');
setTimeout(()=>[...new Set(LETTER.flatMap(l=>l.p))].forEach(k=>{if(k!='VIDEO')new Image().src=`img/${k}.webp`}),2500);
window.__ny={P,cl,ph,go,letter,win,start,gallery,get stage(){return stage},hold:v=>holding=v,get yr(){return yr}};
