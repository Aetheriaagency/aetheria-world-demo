// Paseo por el arte: la cámara entra en cada lámina usando su mapa de profundidad y pasa a la siguiente por un círculo de luz.
// Datos en window.PASEO = {n, foco:[[x0,x1],…]}. Imágenes paseo/<i>.webp y paseo/<i>-z.webp (blanco = cerca). Necesita anime.js (window.anime).
{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const P=$('#paseo'),A=window.anime,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mez=(a,b,t)=>a+(b-a)*t;
const V='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const F=`precision highp float;
uniform sampler2D a,az,b,bz;uniform vec2 res;uniform vec4 ia,ib;uniform vec2 sw;uniform float ra,T,pr;uniform vec2 pc;
// ia = (aspecto, avance, foco, listo)
vec2 pone(vec2 q,vec4 i,float L){ // q: pantalla -.5...5 ; devuelve uv de la lámina para la capa L
  float s=res.x/res.y;vec2 k=s>i.x?vec2(1.,i.x/s):vec2(s/i.x,1.);
  k*=.965;float f=mix(k.x*.5+.0175,1.-k.x*.5-.0175,i.z);
  float z=1.-i.y*(.06+.40*L);
  return vec2(f,.5)+q*k*z+sw*(L-.3)*vec2(.030,.022)*min(1.,k.x*2.2);}
vec3 mundo(sampler2D c,sampler2D d,vec2 q,vec4 i){
  float L=1.,h=0.,La=1.,ha=0.;vec2 u;
  for(int n=0;n<20;n++){u=pone(q,i,L);h=texture2D(d,u).r;if(h>=L)break;La=L;ha=h;L-=.05;}
  float x=(La-ha)/max(1e-3,(La-ha)+(h-L));L=mix(La,L,clamp(x,0.,1.));
  return texture2D(c,pone(q,i,L)).rgb;}
float az1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 uv=gl_FragCoord.xy/res;vec2 q=vec2(uv.x-.5,.5-uv.y);float s=res.x/res.y;
  vec2 e=(q-pc)*vec2(s,1.);float r=length(e),an=atan(e.y,e.x);
  float w=ra*(1.+.016*sin(an*7.+T*1.7)*pr+.010*sin(an*13.-T*2.3)*pr);float g=r-w;vec3 c;
  if(g<0.&&ra>.0005){float l=exp(g*26.)*.05*pr;c=mundo(b,bz,q-e/vec2(s,1.)/max(r,.001)*l,ib);}
  else{float l=exp(-g*20.)*.035*pr;c=mundo(a,az,q-e/vec2(s,1.)/max(r,.001)*l,ia);}
  if(ra>.0005){float o=exp(-abs(g)*95.)*.95+exp(-abs(g)*16.)*.22;o*=.8+.2*sin(an*3.-T*2.6);c+=vec3(1.,.74,.36)*o*pr;}
  // motas de luz
  for(int n=0;n<3;n++){float k=float(n);vec2 m=vec2(uv.x*s,uv.y)*(3.5+k*2.)+vec2(sin(T*.11+k*2.)*.5-sw.x*.35*(k+1.),-T*(.05+.02*k)+sw.y*.3);vec2 id=floor(m),f=fract(m)-.5;float n1=az1(id+k*17.);if(n1>.72){vec2 o=(vec2(az1(id+3.1),az1(id+7.7))-.5)*.6;float d=length(f-o);c+=vec3(1.,.86,.6)*smoothstep(.045,.0,d)*(.35+.35*sin(T*1.3+n1*40.));}}
  c*=1.-.42*pow(length(q*vec2(1.,.95)),2.2)*1.6;
  gl_FragColor=vec4(c,1.);}`;
let gl,C=$('canvas',P),ok=false;
try{gl=!quieto&&C.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'})}catch(_){ }
const U={};
if(gl){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(o));return o},pg=gl.createProgram();
  gl.attachShader(pg,sh(gl.VERTEX_SHADER,V));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(pg);ok=gl.getProgramParameter(pg,gl.LINK_STATUS);
  if(ok){gl.useProgram(pg);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pg,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  ['a','az','b','bz','res','ia','ib','sw','ra','T','pr','pc'].forEach(k=>U[k]=gl.getUniformLocation(pg,k));gl.uniform1i(U.a,0);gl.uniform1i(U.az,1);gl.uniform1i(U.b,2);gl.uniform1i(U.bz,3)}
}
if(!ok||!A){P.classList.add('quieto')}
else{
  const {n:N,foco,focoV}=window.PASEO,E=$('.esc',P),M=[],cap=$$('.cap',P),pun=$$('.ruta button',P),IN=.60;
  const tex=im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  const trae=u=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=u});
  const pide=i=>{if(i<0||i>=N||M[i])return;const m=M[i]={};Promise.all([trae(`paseo/${i}.webp`),trae(`paseo/${i}-z.webp`)]).then(([c,z])=>{m.as=c.width/c.height;m.c=tex(c);m.z=tex(z);m.ok=1},()=>{setTimeout(()=>{M[i]=null;if(Math.abs(i-s)<2.5)pide(i)},1500)})};
  // el resto se va guardando de una en una, en orden, para que ya esté cuando llegues
  const guarda=async()=>{for(let i=1;i<N;i++){while(M.some(m=>m&&!m.ok))await new Promise(r=>setTimeout(r,250));try{await trae(`paseo/${i}-z.webp`);await trae(`paseo/${i}.webp`)}catch(_){ }}};
  // lejos de donde estás se sueltan, para no llenar la memoria del móvil
  const cerca=i=>{[i,i+1,i+2].forEach(pide);if(i&&M[i]&&M[i].ok)pide(i-1);M.forEach((m,j)=>{if(m&&m.ok&&Math.abs(j-i)>3){gl.deleteTexture(m.c);gl.deleteTexture(m.z);M[j]=null}})};
  let an=0,al=0,cal=1,len=0,cta=0,antes=0,fijo=0,calA=0;const talla=()=>{if(an===C.clientWidth&&al===C.clientHeight&&cal===calA)return;calA=cal;const d=Math.min(devicePixelRatio||1,innerWidth<700?1.6:1.25)*cal;an=C.clientWidth;al=C.clientHeight;C.width=Math.round(an*d);C.height=Math.round(al*d);gl.viewport(0,0,C.width,C.height)};
  addEventListener('resize',talla);talla();
  // títulos: letra a letra al entrar, fuera de golpe suave al salir
  const letras=cap.map(c=>{const h=$('h1,h2',c),t=h.textContent;h.setAttribute('aria-label',t);h.innerHTML=t.split(' ').map(w=>`<span class="pal" aria-hidden="true">${[...w].map(x=>`<i>${x}</i>`).join('')}</span>`).join(' ');return $$('i',h)});
  let ver=-1;const pinta=i=>{if(i===ver)return;if(ver>=0){const c=cap[ver];A.animate(c,{opacity:0,translateY:-26,duration:380,ease:'outQuad',onComplete:()=>{if(ver!==+c.dataset.i)c.style.visibility='hidden'}})}
    ver=i;if(i<0)return;const c=cap[i];c.style.visibility='visible';A.utils.remove(c);c.style.opacity=1;c.style.transform='none';
    A.animate(letras[i],{translateY:['.9em','0em'],rotate:[9,0],opacity:[0,1],duration:900,delay:A.stagger(22),ease:'outExpo'});
    const r=$$('p,.bot',c);if(r.length)A.animate(r,{opacity:[0,1],translateY:[24,0],duration:800,delay:A.stagger(120,{start:320}),ease:'outCubic'})};
  // figuras que cruzan: una línea de tiempo de anime.js que mueve el propio paseo (1000 = un mundo)
  const L=A.createTimeline({autoplay:false,defaults:{ease:'linear'}});
  $$('.fig',P).forEach(f=>{const d=JSON.parse(f.dataset.v);L.add(f,{translateX:d.x.map(v=>v+'vw'),translateY:d.y.map(v=>v+'vh'),scale:d.s,rotate:d.r||[0,0],duration:d.d},d.t);L.add(f,{opacity:[0,1],duration:60},d.t);L.add(f,{opacity:[1,0],duration:60},d.t+d.d-60)});
  L.add({x:0},{x:1,duration:1},N*1000);
  let rx=0,ry=0,sx=0,sy=0,s=0,ult=-1,cero=performance.now(),vivo=true,yo=0,ulT=0,cero2=0;
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){rx=e.clientX/innerWidth*2-1;ry=e.clientY/innerHeight*2-1}},{passive:true});
  // móvil: se mira alrededor inclinándolo (donde no hace falta pedir permiso) o arrastrando el dedo de lado
  let gi=null,gj=0,tx=null;
  if(window.DeviceOrientationEvent&&!DeviceOrientationEvent.requestPermission)addEventListener('deviceorientation',e=>{if(e.gamma==null||!matchMedia('(pointer:coarse)').matches||innerWidth>innerHeight)return;if(gi===null){gi=e.gamma;gj=e.beta}gi+=(e.gamma-gi)*.01;gj+=(e.beta-gj)*.01;rx=lim((e.gamma-gi)/16,-1,1);ry=lim((e.beta-gj)/16,-1,1)});
  E.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
  E.addEventListener('touchmove',e=>{if(gi===null&&tx!==null)rx=lim((tx-e.touches[0].clientX)/(innerWidth*.35),-1,1)},{passive:true});
  ['touchend','touchcancel'].forEach(n=>E.addEventListener(n,()=>{tx=null;if(gi===null)rx=0},{passive:true}));
  const meta=()=>lim((scrollY-P.offsetTop)/(P.offsetHeight-al))*(N-1+.55);
  // en vertical cada lámina tiene su recorrido: focoV = centro de lo que se ve, en tanto por uno de la lámina
  const mira=(i,t)=>{const k=an/al/M[i].as;if(k>.62)return mez(foco[i][0],foco[i][1],t);const m=k*.4825+.0175;return lim((mez(focoV[i][0],focoV[i][1],t)-m)/(1-2*m))};
  const img=(i,t,o)=>gl.uniform4f(o,M[i].as,lim(t),mira(i,lim(t)),1);
  const paso=ah=>{requestAnimationFrame(paso);if(!vivo)return;const T=(ah-cero)/1000;s+=(meta()-s)*(yo?.25:.13);const i=Math.min(N-1,Math.floor(s)),f=s-i;
    if(i!==ult){ult=i;cerca(i);pun.forEach((b,j)=>{b.toggleAttribute('aria-current',j===i);b.classList.toggle('ya',j<i)})}
    L.seek(s*1000);pinta(f<.50||i===N-1?i:(f>.93?i+1:-1));
    const m=M[i],n=M[i+1];P.classList.toggle('carga',!m||!m.ok);if(!m||!m.ok)return;if(!cero2){cero2=1;guarda()}
    sx+=((rx||Math.sin(T*.5)*.55)-sx)*.05;sy+=((ry||Math.cos(T*.37)*.4)-sy)*.05;
    const abre=i<N-1&&n&&n.ok?lim((f-IN)/(1-IN)):0,dia=Math.hypot(an/al,1)*.5+.25,u=abre*abre*(3-2*abre),ra=abre?.02+Math.pow(u,1.7)*dia:0;
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.c);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,m.z);
    const k=n&&n.ok?n:m;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,k.c);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,k.z);
    const pre=1-IN,tot=1+pre;img(i,i?(f+pre)/tot:f*.9,U.ia);if(k===n)img(i+1,(f-IN)/tot,U.ib);
    gl.uniform2f(U.res,C.width,C.height);gl.uniform2f(U.sw,sx,sy);gl.uniform1f(U.ra,ra);gl.uniform1f(U.pr,abre?lim(abre*8)*lim((1-abre)*5):0);gl.uniform1f(U.T,T);gl.uniform2f(U.pc,0,-.04*(1-u));gl.drawArrays(gl.TRIANGLES,0,3);
    // si el aparato no llega a 45 por segundo, menos resolución ; si bajarla no ayuda (pantalla a 30), se deja entera
    const dt=ah-ulT;ulT=ah;if(dt<200){len+=dt;if(++cta===40){const med=len/40;if(!fijo){if(antes&&med>antes*.93){cal=1;fijo=1;talla()}else if(med>22&&cal>.55){antes=med;cal*=.75;talla()}else if(antes)fijo=1}len=cta=0}}C.classList.add('listo')};
  new IntersectionObserver(([e])=>{vivo=e.isIntersecting}).observe($('.esc',P));
  const sitio=i=>P.offsetTop+(i+(i?.12:0))/(N-1+.55)*(P.offsetHeight-al);
  pun.forEach((b,i)=>b.onclick=()=>{para();scrollTo({top:sitio(i),behavior:'smooth'})});
  // pasear solo
  const B=$('.solo',P);let prev=0,luz=null;const para=()=>{if(!yo)return;yo=0;if(luz){luz.release().catch(()=>{});luz=null}B.setAttribute('aria-pressed','false');B.textContent=B.dataset.a};
  const anda=ah=>{if(!yo)return;const d=Math.min(50,ah-prev);prev=ah;const f=s%1,q=M[Math.floor(s)+1],v=s<N-1&&f>.5&&!(q&&q.ok)?0:f<.45?.13:.30;yo+=d/1000*v*(P.offsetHeight-al)/(N-1+.55);if(yo>=P.offsetTop+P.offsetHeight-al)return para();scrollTo({top:yo,behavior:'instant'});requestAnimationFrame(anda)};
  B.onclick=()=>{if(yo)return para();B.setAttribute('aria-pressed','true');B.textContent=B.dataset.b;if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{yo?luz=l:l.release()},()=>{});yo=s>N-1?P.offsetTop+1:Math.max(scrollY,P.offsetTop+1);prev=performance.now();requestAnimationFrame(anda)};
  ['wheel','touchstart','keydown'].forEach(e=>addEventListener(e,x=>{if(x.target!==B)para()},{passive:true}));
  C.addEventListener('webglcontextlost',()=>{vivo=false;P.classList.add('quieto')});
  window.__paseo={get s(){return s},get cal(){return cal},M};requestAnimationFrame(paso);
}
// lo de abajo aparece según llegas
if(A&&!quieto&&'IntersectionObserver'in window){
  const o=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);const q=e.target.matches('ul')?[...e.target.children]:[e.target];
    A.animate(q,{opacity:[0,1],translateY:[70,0],rotateX:[14,0],scale:[.94,1],duration:1000,delay:A.stagger(75),ease:'outExpo'})}),{threshold:.08});
  $$('.g,.b>h2,.gran,.cab').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){(e.matches('ul')?[...e.children]:[e]).forEach(x=>x.style.opacity=0);o.observe(e)}});
}
}
