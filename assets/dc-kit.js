/* DC exam-notes diagram kit: turns small data-* specs into SVG figures. */
(function(){
const NS='http://www.w3.org/2000/svg';let UID=0;
const INK='#1d2433',ACC='#1f5fbf',RED='#b4441c',MUT='#8a93a3',GRN='#1f7a4d';
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
function svg(w,h){const s=el('svg',{viewBox:`0 0 ${w} ${h}`,width:w,height:h,'font-family':'system-ui,sans-serif','font-size':12});const id='ah'+(++UID);s._ah=id;
 const d=el('defs',{},s);const m=el('marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'},d);el('path',{d:'M0,0L10,5L0,10z',fill:INK},m);return s}
function txt(s,x,y,t,o={}){const lines=String(t).split('//');const n=lines.length;const lh=o.lh||14;
 const e=el('text',{x,y:y-(n-1)*lh/2,'text-anchor':o.a||'middle','dominant-baseline':'middle',fill:o.c||INK,'font-size':o.fs||12,'font-style':o.it?'italic':'normal','font-weight':o.b?'600':'400'},s);
 lines.forEach((l,i)=>{const sp=el('tspan',{x,dy:i?lh:0},e);sp.textContent=l});return e}
function line(s,pts,o={}){return el('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:o.c||INK,'stroke-width':o.w||1.5,'stroke-dasharray':o.d||'', 'marker-end':o.arrow?`url(#${s._ah})`:''},s)}
function fig(host,s,cap){host.innerHTML='';host.appendChild(s);const c=host.getAttribute('data-cap')||cap;if(c){const f=document.createElement('figcaption');f.textContent=c;host.appendChild(f)}}

/* ---------- block diagrams ----------
 data-bd="id@col,row<kind>Label; ... ; a-b:lab; c|d; e~f"
 kinds: = box, > plain text, x multiplier, + summer, o circle, s switch label   */
function bd(host){
 const spec=host.getAttribute('data-bd').split(';').map(t=>t.trim()).filter(Boolean);
 const CW=+host.getAttribute('data-cw')||132,RH=+host.getAttribute('data-rh')||74,P=14;
 const N={},E=[];let mc=0,mr=0,nr=0;
 for(const t of spec){let m=t.match(/^(\w+)@(-?[\d.]+),(-?[\d.]+)([=>x+o])(.*)$/);
  if(m){N[m[1]]={c:+m[2],r:+m[3],k:m[4],l:m[5].trim()};mc=Math.max(mc,+m[2]);mr=Math.max(mr,+m[3]);nr=Math.min(nr,+m[3]);continue}
  m=t.match(/^(\w+)([-|~^<_])(\w+)(?::(.*))?$/);if(m)E.push({a:m[1],op:m[2],b:m[3],l:m[4]||''})}
 const fb=E.some(e=>e.op==='~')?RH*.55:0;
 const W=(mc+1)*CW+2*P,H=(mr-nr+1)*RH+2*P+fb;const s=svg(W,H);
 for(const id in N){const n=N[id];n.x=P+n.c*CW+CW/2;n.y=P+(n.r-nr)*RH+RH/2;
  if(n.k==='='){const lines=n.l.split('//');const L=Math.max(...lines.map(x=>x.length));n.w=Math.min(CW-4,Math.max(64,L*6.9+16));n.h=Math.max(36,lines.length*14+14)}
  else if(n.k==='>'){n.w=Math.min(CW-6,n.l.length*6.6+6);n.h=16}
  else{n.w=n.h=32}}
 const side=(n,dir)=>{switch(dir){case'R':return[n.x+n.w/2,n.y];case'L':return[n.x-n.w/2,n.y];case'T':return[n.x,n.y-n.h/2];default:return[n.x,n.y+n.h/2]}};
 for(const e of E){const a=N[e.a],b=N[e.b];if(!a||!b)continue;let pts;
  if(e.op==='-'){const p=side(a,'R'),q=side(b,'L');
   if(Math.abs(p[1]-q[1])<1)pts=[p,q];else{const mx=(a.c===b.c-1||q[0]>p[0])?(p[0]+q[0])/2:p[0]+10;pts=[p,[mx,p[1]],[mx,q[1]],q]}}
  else if(e.op==='|'){const down=b.y>a.y;const p=side(a,down?'B':'T'),q=side(b,down?'T':'B');pts=Math.abs(p[0]-q[0])<1?[p,q]:[p,[p[0],(p[1]+q[1])/2],[q[0],(p[1]+q[1])/2],q]}
  else if(e.op==='_'){/* a's left -> b's right (leftward) */const p=side(a,'L'),q=side(b,'R');pts=Math.abs(p[1]-q[1])<1?[p,q]:[p,[(p[0]+q[0])/2,p[1]],[(p[0]+q[0])/2,q[1]],q]}
  else if(e.op==='^'||e.op==='<'){/* a's right (^) or left (<) -> b's top/bottom */const p=side(a,e.op==='^'?'R':'L'),q=side(b,b.y<a.y?'B':'T');pts=[p,[q[0],p[1]],q]}
  else{/* ~ feedback: from a's bottom down, back to b's bottom */const p=side(a,'B'),q=side(b,'B');const yb=Math.max(p[1],q[1])+fb*.75+RH*.12;pts=[p,[p[0],yb],[q[0],yb],q]}
  line(s,pts,{arrow:true});
  if(e.l){const i=Math.floor((pts.length-1)/2);const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];const horiz=Math.abs(pts[i][1]-pts[i+1][1])<1;
   txt(s,m[0]+(horiz?0:6),m[1]-(horiz?9:0),e.l,{fs:11,c:ACC,a:horiz?'middle':'start',it:true})}}
 let ci=0;for(const id in N){const n=N[id];
  if(n.k==='='){el('rect',{x:n.x-n.w/2,y:n.y-n.h/2,width:n.w,height:n.h,rx:6,fill:['#fff3b0','#cfe8f7','#d8efc0','#ffe0c2','#e6defa'][ci++%5],stroke:INK,'stroke-width':1.6},s);txt(s,n.x,n.y,n.l,{b:true})}
  else if(n.k==='>'){txt(s,n.x,n.y,n.l,{it:true,c:'#333'})}
  else{el('circle',{cx:n.x,cy:n.y,r:16,fill:'#fbd9e0',stroke:INK,'stroke-width':1.5},s);txt(s,n.x,n.y,n.k==='x'?'×':n.k==='+'?'Σ':n.l,{fs:n.k==='o'?10:17});
   if(n.k!=='o'&&n.l)txt(s,n.x,n.y-28,n.l,{fs:10,c:MUT})}}
 fig(host,s)}

/* ---------- line codes & keyed carriers ---------- data-code="unrz" data-bits="1011" */
function code(host){
 const bits=host.getAttribute('data-bits').split('').map(Number);const kinds=host.getAttribute('data-code').split(',');
 const T=46,L=78,A=16,RH=58,W=L+bits.length*T+14,H=26+kinds.length*RH;const s=svg(W,H);
 const names={unrz:'Unipolar NRZ',urz:'Unipolar RZ',pnrz:'Polar NRZ',prz:'Polar RZ',ami:'AMI (bipolar)',manch:'Manchester',dmanch:'Diff. Manchester',nrz:'Data (NRZ)',ask:'BASK',psk:'BPSK',fsk:'BFSK',dpsk:'DPSK'};
 bits.forEach((b,i)=>{txt(s,L+i*T+T/2,10,b,{b:true});el('line',{x1:L+i*T,y1:18,x2:L+i*T,y2:H-4,stroke:'#e3e6ec'},s)});
 el('line',{x1:L+bits.length*T,y1:18,x2:L+bits.length*T,y2:H-4,stroke:'#e3e6ec'},s);
 kinds.forEach((k,r)=>{const y0=26+r*RH+RH/2;txt(s,4,y0,names[k]||k,{a:'start',fs:11,b:true});el('line',{x1:L,y1:y0,x2:W-10,y2:y0,stroke:'#d0d4dc','stroke-dasharray':'3 3'},s);
  const pts=[];const seg=(x0,x1,v)=>{pts.push([x0,y0-v*A],[x1,y0-v*A])};
  if(['ask','psk','fsk','dpsk'].includes(k)){let ref=1;const p=[];bits.forEach((b,i)=>{let ph=0,amp=1,cyc=2;
    if(k==='ask')amp=b;if(k==='psk')ph=b?0:Math.PI;if(k==='fsk')cyc=b?3:1.5;
    if(k==='dpsk'){ref=b?1-ref:ref;ph=ref?0:Math.PI}
    for(let j=0;j<=40;j++){const t=j/40;p.push([L+(i+t)*T,y0-amp*A*Math.sin(2*Math.PI*cyc*t+ph)])}});
   line(s,p,{c:ACC,w:1.3});return}
  let last=-1,lvl=1;
  bits.forEach((b,i)=>{const x=L+i*T,h=x+T/2,e=x+T;
   switch(k){case'nrz':case'unrz':seg(x,e,b);break;case'urz':seg(x,h,b);seg(h,e,0);break;case'pnrz':seg(x,e,b?1:-1);break;
    case'prz':seg(x,h,b?1:-1);seg(h,e,0);break;case'ami':if(b){last=-last;seg(x,e,last)}else seg(x,e,0);break;
    case'manch':seg(x,h,b?1:-1);seg(h,e,b?-1:1);break;
    case'dmanch':if(i===0)lvl=1;else if(b===0)lvl=-lvl;seg(x,h,lvl);lvl=-lvl;seg(h,e,lvl);break}});
  line(s,pts,{c:ACC,w:2})});
 fig(host,s)}

/* ---------- pulse-modulation traces ---------- data-pm="msg,ideal,natural,flat,pwm,ppm,clock,ramp" */
function pm(host){
 const kinds=host.getAttribute('data-pm').split(',');const N=8,T=60,L=78,RH=70,W=L+N*T+16,H=kinds.length*RH+8;const s=svg(W,H);
 const m=t=>0.55+0.35*Math.sin(2*Math.PI*t/(N*T)*1.0+0.3);const tau=T*0.35;
 const names={msg:'m(t)',ideal:'Ideal',natural:'Natural',flat:'Flat-top/PAM',pam:'PAM',pwm:'PWM',ppm:'PPM',clock:'Clock',ramp:'Sawtooth',ttl:'Train'};
 kinds.forEach((k,r)=>{const yb=r*RH+RH-10,A=RH-22;txt(s,4,yb-A/2,names[k]||k,{a:'start',fs:11,b:true});line(s,[[L,yb],[W-8,yb]],{c:'#c9cfd9',w:1});
  const curve=[];for(let x=0;x<=N*T;x+=3)curve.push([L+x,yb-A*m(x)]);
  if(['msg','ideal','natural','flat','pam'].includes(k))line(s,curve,{c:k==='msg'?ACC:MUT,w:k==='msg'?2:1,d:k==='msg'?'':'4 3'});
  for(let n=0;n<N;n++){const x=L+n*T+8,v=m(n*T+8);
   if(k==='ideal'){line(s,[[x,yb],[x,yb-A*v]],{c:INK,w:2,arrow:true})}
   if(k==='natural'){const p=[[x,yb]];for(let u=0;u<=tau;u+=2)p.push([x+u,yb-A*m(n*T+8+u)]);p.push([x+tau,yb]);line(s,p,{c:INK,w:1.8})}
   if(k==='flat'||k==='pam'||k==='ttl'){const vv=k==='ttl'?0.9:v;line(s,[[x,yb],[x,yb-A*vv],[x+tau,yb-A*vv],[x+tau,yb]],{c:INK,w:1.8})}
   if(k==='clock')line(s,[[x,yb],[x,yb-A*.8],[x+4,yb-A*.8],[x+4,yb]],{c:INK,w:1.6});
   if(k==='ramp')line(s,[[L+n*T,yb],[L+n*T+T-2,yb-A*.9],[L+n*T+T-2,yb]],{c:MUT,w:1.3});
   const w=8+(T-22)*v;
   if(k==='pwm')line(s,[[x,yb],[x,yb-A*.8],[x+w,yb-A*.8],[x+w,yb]],{c:INK,w:1.8});
   if(k==='ppm'){const xp=x+w;line(s,[[xp,yb],[xp,yb-A*.8],[xp+5,yb-A*.8],[xp+5,yb]],{c:INK,w:1.8});el('line',{x1:x,y1:yb+3,x2:x,y2:yb-4,stroke:RED},s)}}
 });fig(host,s)}

/* ---------- spectra of sampled signal ---------- data-spec="fm,fs" */
function spec(host){
 const [fm,fs]=host.getAttribute('data-spec').split(',').map(Number);const W=620,H=170,cx=W/2,yb=H-34,sc=(W/2-30)/(fs*1.6+fm);const s=svg(W,H);
 line(s,[[16,yb],[W-10,yb]],{arrow:true});txt(s,W-12,yb+14,'f',{it:true});
 for(let k=-2;k<=2;k++){const c=cx+k*fs*sc;if(c-fm*sc<10||c+fm*sc>W-12)continue;
  el('path',{d:`M${c-fm*sc},${yb}L${c},${yb-95}L${c+fm*sc},${yb}Z`,fill:k?'#e7eefb':'#cfe0fb',stroke:ACC,'stroke-width':1.5,'fill-opacity':.75},s);
  txt(s,c,yb+14,k===0?'0':(k>0?'':'−')+(Math.abs(k)>1?Math.abs(k):'')+'fs',{fs:11})}
 txt(s,cx+fm*sc,yb+28,'fm',{fs:11,c:ACC});txt(s,cx-fm*sc,yb+28,'−fm',{fs:11,c:ACC});
 if(fs>=2*fm){if(fs>2*fm){txt(s,cx+fs*sc/2,yb-104,'guard band',{fs:11,c:GRN});line(s,[[cx+fm*sc,yb-92],[cx+(fs-fm)*sc,yb-92]],{c:GRN,w:1.2})}}
 else{txt(s,cx+fs*sc/2,yb-104,'overlap = aliasing',{fs:11,c:RED,b:true})}
 txt(s,cx,14,fs>2*fm?'fs > 2fm':fs===2*fm?'fs = 2fm (Nyquist)':'fs < 2fm',{b:true});
 fig(host,s)}

/* ---------- constellations ---------- data-con="bpsk|qpsk|8psk|16qam|bfsk" */
function con(host){
 const k=host.getAttribute('data-con');const W=300,H=280,cx=150,cy=140,R=95;const s=svg(W,H);
 line(s,[[16,cy],[W-10,cy]],{arrow:true,c:MUT});line(s,[[cx,H-10],[cx,12]],{arrow:true,c:MUT});
 txt(s,W-14,cy-12,k==='bfsk'?'φ₁':'φ₁ (I)',{fs:11});txt(s,cx+24,16,k==='bfsk'?'φ₂':'φ₂ (Q)',{fs:11});
 let P=[];
 if(k==='bpsk'){P=[[1,0,'1  (+√Eb)'],[-1,0,'0  (−√Eb)']];line(s,[[cx,24],[cx,H-24]],{c:RED,d:'5 4'})}
 if(k==='qpsk'){P=[[.7,.7,'11'],[-.7,.7,'01'],[-.7,-.7,'00'],[.7,-.7,'10']];el('circle',{cx,cy,r:R,fill:'none',stroke:'#d5dae3','stroke-dasharray':'3 3'},s)}
 if(k==='8psk'){const g=['000','001','011','010','110','111','101','100'];for(let i=0;i<8;i++){const a=i*Math.PI/4;P.push([Math.cos(a),Math.sin(a),g[i]])}el('circle',{cx,cy,r:R,fill:'none',stroke:'#d5dae3','stroke-dasharray':'3 3'},s)}
 if(k==='16qam'){const g=['00','01','11','10'];for(let i=0;i<4;i++)for(let j=0;j<4;j++)P.push([(-3+2*i)/3.4,(-3+2*j)/3.4,g[i]+g[j]]);
  for(const v of[-2,2])line(s,[[cx+v/3.4*R,20],[cx+v/3.4*R,H-20]],{c:RED,d:'4 4',w:1});for(const v of[-2,2])line(s,[[20,cy+v/3.4*R],[W-20,cy+v/3.4*R]],{c:RED,d:'4 4',w:1})}
 if(k==='bfsk'){P=[[.8,0,'s₁ (bit 1)'],[0,.8,'s₂ (bit 0)']];line(s,[[cx-20,cy+20],[cx+R+20,cy-R-20]],{c:RED,d:'5 4'});txt(s,cx+R+8,cy-R+6,'boundary',{fs:10,c:RED,a:'start'})}
 if(k==='qpsk'||k==='16qam'&&false){}
 if(k==='qpsk'){line(s,[[cx,24],[cx,H-24]],{c:RED,d:'5 4'});line(s,[[24,cy],[W-24,cy]],{c:RED,d:'5 4'})}
 for(const [x,y,l] of P){const X=cx+x*R,Y=cy-y*R;el('circle',{cx:X,cy:Y,r:5,fill:ACC},s);txt(s,X+(k==='bpsk'?0:0),Y-12,l,{fs:k==='16qam'?9.5:11,b:true})}
 if(k==='qpsk'){line(s,[[cx,cy],[cx+.7*R,cy-.7*R]],{c:GRN,w:1});txt(s,cx+30,cy-8,'45°',{fs:10,c:GRN})}
 fig(host,s)}

/* ---------- delta modulation staircase ---------- data-dm="dm|adm" */
function dm(host){
 const adm=host.getAttribute('data-dm')==='adm';const W=600,H=200,L=30,yb=170,N=46,T=(W-L-10)/N;const s=svg(W,H);
 const x=t=>{if(t<0.25)return 0.15+0.05*Math.sin(t*20);if(t<0.5)return 0.15+(t-0.25)*3.2;return 0.95-0.0*(t)+0.03*Math.sin(t*30)};
 const sig=[];for(let i=0;i<=200;i++){const t=i/200;sig.push([L+t*(W-L-10),yb-140*x(t)])}line(s,sig,{c:ACC,w:2});
 let y=0.1,d=0.045,prev=0;const st=[[L,yb-140*y]];
 for(let n=0;n<N;n++){const t=n/N;const b=x(t)>=y?1:-1;if(adm){d=(b===prev)?Math.min(d*1.4,0.12):Math.max(d/1.5,0.03)}prev=b;y+=b*d;st.push([L+n*T,yb-140*y],[L+(n+1)*T,yb-140*y])}
 line(s,st,{c:INK,w:1.4});line(s,[[L,yb+6],[W-8,yb+6]],{arrow:true,c:MUT});txt(s,W-14,yb+18,'t',{it:true});
 txt(s,L+0.12*(W-L),30,adm?'small steps (slow signal)':'granular noise',{fs:11,c:GRN,b:true});
 txt(s,L+0.38*(W-L),20,adm?'step grows (fast signal)':'slope overload',{fs:11,c:RED,b:true});
 txt(s,W-130,yb-150,'— m(t)   ▭ staircase m̂(t)',{fs:10,c:MUT});fig(host,s)}

/* ---------- plots ---------- data-plot="hb|gauss|eye|sinc|ber|compand|quant|cap" */
function plot(host){
 const k=host.getAttribute('data-plot');const W=440,H=240,L=46,B=200,R=W-14,T=16;const s=svg(W,H);
 const X=u=>L+u*(R-L),Y=v=>B-v*(B-T);line(s,[[L,B],[R+4,B]],{arrow:true,c:MUT});line(s,[[L,B],[L,T-6]],{arrow:true,c:MUT});
 const curve=(f,a=0,b=1,o={})=>{const p=[];for(let i=0;i<=200;i++){const u=a+(b-a)*i/200;p.push([X(u),Y(Math.max(0,Math.min(1.02,f(u))))])}return line(s,p,o)};
 if(k==='hb'){curve(u=>u<=0||u>=1?0:-(u*Math.log2(u)+(1-u)*Math.log2(1-u)),0.0001,0.9999,{c:ACC,w:2});
  line(s,[[X(.5),B],[X(.5),Y(1)]],{c:RED,d:'4 3'});txt(s,X(.5),B+14,'p = 0.5');txt(s,X(1),B+14,'1');txt(s,L-10,Y(1),'1',{a:'end'});txt(s,X(.5),Y(1)-8,'H max = 1 bit',{c:RED,fs:11});txt(s,L+4,T,'H(p) bits',{a:'start',fs:11})}
 if(k==='gauss'){const g=(u,m)=>Math.exp(-((u-m)*(u-m))/(2*.018));curve(u=>.9*g(u,.3),0,1,{c:ACC,w:2});curve(u=>.9*g(u,.7),0,1,{c:GRN,w:2});
  const p=[[X(.5),B]];for(let u=.5;u<=1;u+=.01)p.push([X(u),Y(.9*g(u,.3))]);p.push([X(1),B]);el('polygon',{points:p.map(q=>q.join(',')).join(' '),fill:RED,'fill-opacity':.3},s);
  line(s,[[X(.5),B],[X(.5),T]],{c:RED,d:'4 3'});txt(s,X(.3),B+14,'−√Eb (0)');txt(s,X(.7),B+14,'+√Eb (1)');txt(s,X(.5),T-2,'threshold λ = 0',{fs:11,c:RED});txt(s,X(.62),Y(.16),'Pe',{c:RED,b:true})}
 if(k==='eye'){const rc=t=>{const a=Math.PI*t;const s1=Math.abs(t)<1e-6?1:Math.sin(a)/a;const d=1-t*t;return Math.abs(d)<1e-4?0:s1*Math.cos(a/2)/d};
  const seqs=[[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]];
  for(const q of seqs){const p=[];for(let i=0;i<=120;i++){const t=-1+2*i/120;let v=0;for(let n=-1;n<=1;n++)v+=q[n+1]*rc(t-n);p.push([X((t+1)/2),Y(.5+v*.38)])}line(s,p,{c:ACC,w:1.2})}
  line(s,[[X(.5),T],[X(.5),B]],{c:RED,d:'4 3'});txt(s,X(.5),B+14,'best sampling instant',{fs:11,c:RED});txt(s,X(.5)+6,Y(.5),'eye opening ↕ (noise margin)',{fs:10,a:'start',c:GRN});txt(s,X(.86),T+8,'zero-crossing jitter',{fs:10,c:MUT})}
 if(k==='sinc'){const sc=u=>Math.abs(u)<1e-6?1:Math.sin(Math.PI*u)/(Math.PI*u);const xs=[.5,.9,.7,.3,.45];const tot=[];
  xs.forEach((a,n)=>{curve(u=>.3+.55*a*sc((u*6-1)-n),0,1,{c:'#9fb6dc',w:1});line(s,[[X((n+1)/6),Y(.3)],[X((n+1)/6),Y(.3+.55*a)]],{c:INK,w:2})});
  curve(u=>{let v=0;xs.forEach((a,n)=>v+=a*sc((u*6-1)-n));return .3+.55*v},0,1,{c:ACC,w:2.2});line(s,[[L,Y(.3)],[R,Y(.3)]],{c:'#ccc',d:'3 3'});txt(s,X(.5),B+14,'samples x(nTs) × shifted sinc pulses add up to x(t)',{fs:11})}
 if(k==='ber'){const erfc=x=>{const t=1/(1+.5*x);return t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))};
  const yl=v=>(Math.log10(v)+7)/6.7;const xdb=u=>u*14;
  curve(u=>yl(.5*erfc(Math.sqrt(Math.pow(10,xdb(u)/10)))),0,.95,{c:ACC,w:2});curve(u=>yl(.5*erfc(Math.sqrt(Math.pow(10,xdb(u)/10)/2))),0,1,{c:GRN,w:2});curve(u=>yl(.5*Math.exp(-Math.pow(10,xdb(u)/10)/2)),0,1,{c:RED,w:2,d:'5 3'});
  [0,2,4,6,8,10,12,14].forEach(d=>txt(s,X(d/14),B+13,d,{fs:10}));[-1,-3,-5].forEach(e=>txt(s,L-6,Y(yl(Math.pow(10,e))),'10'+(e===-1?'⁻¹':e===-3?'⁻³':'⁻⁵'),{a:'end',fs:10}));
  txt(s,X(.5),B+28,'Eb/N0 (dB)',{fs:11});txt(s,X(.30),Y(.30),'BPSK = QPSK',{c:ACC,fs:11,b:true,a:'end'});txt(s,X(.78),Y(.40),'coherent BFSK',{c:GRN,fs:11,b:true});txt(s,X(.82),Y(.62),'non-coherent BFSK',{c:RED,fs:10})}
 if(k==='compand'){const mu=255;curve(u=>Math.log(1+mu*u)/Math.log(1+mu),0,1,{c:ACC,w:2});curve(u=>u,0,1,{c:MUT,d:'4 3'});txt(s,X(.55),Y(.92),'μ-law (μ = 255)',{c:ACC,fs:11});txt(s,X(.7),Y(.6),'no companding',{c:MUT,fs:11});txt(s,X(1),B+14,'|x|/xmax');txt(s,L+4,T,'|y|/ymax',{a:'start',fs:11})}
 if(k==='quant'){const st=[];for(let i=-4;i<4;i++){const y=(i+.5)/8+.5;st.push([X((i+4)/8),Y(y)],[X((i+5)/8),Y(y)])}line(s,st,{c:ACC,w:2});curve(u=>u,0,1,{c:MUT,d:'4 3'});
  txt(s,X(.18),Y(.86),'mid-rise uniform quantizer',{fs:11,c:ACC,a:'start'});txt(s,X(1),B+14,'input x');txt(s,L+4,T,'output',{a:'start',fs:11});txt(s,X(.62),Y(.5)+4,'step Δ',{fs:10,c:RED,a:'start'})}
 if(k==='cap'){curve(u=>{const b=u*6+.02;return b*Math.log2(1+1/b)/1.4427/1.05},0,1,{c:ACC,w:2});line(s,[[L,Y(1/1.05)],[R,Y(1/1.05)]],{c:RED,d:'5 3'});
  txt(s,R-4,Y(1/1.05)-9,'C∞ = 1.44 S/N0',{a:'end',c:RED,fs:11});txt(s,X(1),B+14,'bandwidth B');txt(s,L+4,T,'capacity C',{a:'start',fs:11})}
 fig(host,s)}

/* ---------- easy hand-drawable pictures ---------- data-easy="name" */
const FY='#fff3b0',FB='#cfe8f7',FG='#d8efc0',FP='#fbd9e0',FO='#ffe0c2';
const bx=(s,x,y,w,h,t,f,o={})=>{el('rect',{x,y,width:w,height:h,rx:o.rx??5,fill:f||'#fff',stroke:INK,'stroke-width':1.4},s);if(t!=='')txt(s,x+w/2,y+h/2,t,o)};
const ar=(s,a,b,c,d,o={})=>line(s,[[a,b],[c,d]],{arrow:true,...o});
const dot=(s,x,y,c,r)=>el('circle',{cx:x,cy:y,r:r||4.5,fill:c||ACC},s);
const fn=(s,f,x0,x1,o={})=>{const p=[];for(let i=0;i<=160;i++){const x=x0+(x1-x0)*i/160;p.push([x,f(x)])}return line(s,p,{c:ACC,w:2,...o})};
const EZ={
alias(){const s=svg(560,170),x0=30,w=500,y=80;fn(s,x=>y-45*Math.sin(2*Math.PI*5*(x-x0)/w),x0,x0+w,{c:MUT,w:1.3});fn(s,x=>y+45*Math.sin(2*Math.PI*(x-x0)/w),x0,x0+w,{c:RED,d:'6 4'});
 for(let i=0;i<=6;i++){const x=x0+w*i/6;dot(s,x,y-45*Math.sin(2*Math.PI*5*i/6),INK,5)}txt(s,280,16,'grey = real fast signal,  dots = samples taken too slowly',{fs:12});txt(s,280,152,'red = the WRONG slow signal the receiver sees (alias)',{c:RED,b:true});return s},
aperture(){const s=svg(600,170);const sc=u=>u<1e-6?1:Math.sin(Math.PI*u)/(Math.PI*u);[['flat-top droops',u=>.8*sc(u*.6),RED],['equalizer lifts',u=>.5/sc(u*.6)*.98,GRN],['result is flat',u=>.65,ACC]].forEach(([t,f,c],i)=>{const x=20+i*200,b=130;line(s,[[x,20],[x,b],[x+150,b]],{w:1.2,c:MUT});fn(s,v=>b-100*f((v-x)/150),x,x+145,{c,w:2.5});txt(s,x+75,152,t,{b:true,c});if(i<2)txt(s,x+175,75,i?'=':'×',{fs:24})});return s},
tdm(){const s=svg(640,250),cols=[FY,FB,FG];
 for(let i=0;i<3;i++){const y=40+i*45;[0,1].forEach(r=>{const X=r?590:10;bx(s,X,y-14,44,28,'m'+(i+1),cols[i]);});ar(s,54,y,118,[60,85,110][i]);ar(s,522,[60,85,110][i],588,y)}
 [150,490].forEach((c,r)=>{el('circle',{cx:c,cy:85,r:38,fill:'#fff',stroke:INK,'stroke-width':1.4,'stroke-dasharray':'4 3'},s);line(s,[[c,85],[c+(r?32:-32),62]],{w:3,c:RED});dot(s,c,85,RED);txt(s,c,139,r?'De-commutator':'Commutator',{b:true});txt(s,c,153,'(rotating switch)',{fs:10,c:MUT})});
 ar(s,188,85,268,85);bx(s,270,66,100,38,'Channel',FO);ar(s,370,85,450,85);line(s,[[150,44],[150,22],[490,22],[490,44]],{d:'5 4',c:GRN});txt(s,320,12,'both switches must turn together (sync)',{c:GRN,fs:11});
 const f=['1','2','3','sync','1','2','3','sync'];f.forEach((t,i)=>bx(s,80+i*60,180,60,32,t,i%4===3?FP:cols[i%4],{rx:0,b:true}));txt(s,200,228,'← one frame = Ts →',{fs:11});txt(s,440,228,'← next frame →',{fs:11});return s},
crosstalk(){const s=svg(560,150),b=115;line(s,[[20,b],[540,b]]);[[60,ACC],[230,GRN],[400,RED]].forEach(([x,c],i)=>{const p=[[x,b],[x,35],[x+70,35]];for(let t=0;t<=170;t+=5)p.push([x+70+t,b-80*Math.exp(-t/55)]);line(s,p.filter(q=>q[0]<=540),{c,w:2});txt(s,x+35,25,'slot '+(i+1),{b:true,c});el('line',{x1:x,y1:b-4,x2:x,y2:b+6,stroke:INK},s)});txt(s,280,138,'the tail of one pulse leaks into the next slot = crosstalk. A guard time gap fixes it.',{fs:11.5});return s},
ppmsteps(){const s=svg(580,215),w=[20,38,56,44,26];['PWM','differentiate','PPM'].forEach((t,i)=>txt(s,4,48+i*66,t,{a:'start',b:true,fs:12}));
 w.forEach((d,i)=>{const x=110+i*92;line(s,[[x-12,60],[x,60],[x,28],[x+d,28],[x+d,60],[x+80,60]],{c:ACC,w:2});line(s,[[x-12,120],[x+80,120]],{c:MUT,w:1});line(s,[[x,120],[x,100]],{w:2,c:MUT});line(s,[[x+d,120],[x+d,146]],{w:2.5,c:RED});line(s,[[x-12,190],[x+d,190],[x+d,160],[x+d+9,160],[x+d+9,190],[x+80,190]],{c:GRN,w:2.2});line(s,[[x+d,60],[x+d,190]],{d:'3 3',c:'#bbb',w:1})});
 txt(s,330,206,'every falling edge of PWM → one spike → one fixed pulse of PPM',{fs:11.5});return s},
pcmcode(){const s=svg(600,290),v=[2.2,3.9,5.3,6.1,5.8,4.6,3.2,2.1],b=230,h=26;for(let l=0;l<8;l++){const y=b-l*h;line(s,[[60,y],[585,y]],{c:'#e1e5ec',w:1});txt(s,30,y,l+' = '+l.toString(2).padStart(3,'0'),{fs:11})}
 const pt=v.map((a,i)=>[95+i*65,b-a*h]);line(s,pt,{c:MUT,w:1.5,d:'5 4'});v.forEach((a,i)=>{const x=95+i*65,q=Math.round(a);el('rect',{x:x-11,y:b-q*h,width:22,height:q*h,fill:FB,stroke:ACC},s);dot(s,x,b-a*h,RED,4);txt(s,x,b+20,q.toString(2).padStart(3,'0'),{b:true,c:ACC,fs:14})});txt(s,320,b+44,'red dot = real sample,  bar = nearest level (quantized),  blue = the 3 bits actually sent',{fs:11.5});return s},
quant2(){const s=svg(600,220);[[150,'Mid-RISE: origin on the rising part',.5],[450,'Mid-TREAD: origin on the flat part',0]].forEach(([c,t,o])=>{ar(s,c-130,105,c+130,105,{c:MUT,w:1});ar(s,c,200,c,12,{c:MUT,w:1});const p=[];if(o)for(let i=-3;i<3;i++)p.push([c+i*34,105-(i+.5)*26],[c+(i+1)*34,105-(i+.5)*26]);else for(let i=-3;i<=3;i++)p.push([c+(i-.5)*34,105-i*26],[c+(i+.5)*34,105-i*26]);line(s,p,{c:RED,w:2.5});txt(s,c,212,t,{fs:12,b:true})});return s},
unipdf(){const s=svg(420,150);ar(s,30,115,400,115,{c:MUT});ar(s,210,125,210,12,{c:MUT});el('rect',{x:120,y:50,width:180,height:65,fill:FB,stroke:ACC,'stroke-width':2},s);txt(s,120,130,'−Δ/2');txt(s,300,130,'+Δ/2');txt(s,236,40,'1/Δ',{b:true});txt(s,385,130,'error e');txt(s,210,86,'every error is equally likely',{fs:11});return s},
compand3(){const s=svg(640,150);[['Compressor',FY,u=>Math.pow(u,.35)],['Uniform quantizer',FB,u=>Math.min(1,Math.floor(u*6+.5)/6)],['Expander',FG,u=>Math.pow(u,2.8)]].forEach(([t,f,g],i)=>{const x=75+i*180;bx(s,x,25,110,80,'',f);fn(s,v=>98-66*g((v-x-8)/94),x+8,x+102,{c:RED,w:2.2});txt(s,x+55,120,t,{b:true});ar(s,x-65,65,x-2,65)});ar(s,545,65,605,65);txt(s,40,48,'m(t)',{it:true});txt(s,585,48,'output',{it:true});txt(s,320,142,'lift weak sounds → quantize → bring them back down',{fs:11.5,c:MUT});return s},
dmbits(){const s=svg(600,240),b='111101000101'.split('').map(Number);let y=170;const st=24,x0=50,p=[[x0,y]];b.forEach((k,i)=>{y-=(k?1:-1)*st;p.push([x0+i*44,y],[x0+(i+1)*44,y]);txt(s,x0+i*44+22,208,k,{b:true,fs:14,c:k?ACC:RED});});
 const sm=[[50,160],[94,132],[138,108],[182,84],[226,73],[270,78],[314,90],[358,112],[402,130],[446,130],[490,127],[534,122],[578,124]];line(s,sm,{c:GRN,w:2.4});line(s,p,{w:1.8});txt(s,24,208,'bit',{fs:11});txt(s,300,231,'go UP one step = send 1,  and go DOWN one step = send 0',{fs:11.5});txt(s,490,100,'green = m(t)',{c:GRN,fs:11});return s},
isi(){const s=svg(600,150),b=110;[[20,60,'good: pulses die out in time',GRN],[320,60,'ISI: pulses spread and mix',RED]].forEach(([x,g,t,c],k)=>{line(s,[[x,b],[x+260,b]]);for(let i=0;i<3;i++){const m=x+60+i*70,d=k?46:20;fn(s,v=>b-80*Math.exp(-Math.pow((v-m)/d,2)),x,x+260,{c:[ACC,GRN,RED][i]})}txt(s,x+130,136,t,{b:true,c})});return s},
modtree(){const s=svg(460,190);txt(s,230,24,'v(t)  =  V   sin( 2π · f · t  +  θ )',{fs:20,b:true});[[155,'ASK','amplitude',FY],[240,'FSK','frequency',FB],[315,'PSK','phase',FG]].forEach(([x,t,n,f],i)=>{const tx=[80,230,380][i];ar(s,x,40,tx,76);bx(s,tx-50,78,100,40,t+'//'+n,f,{b:true})});bx(s,180,145,100,34,'QAM',FP,{b:true,fs:14});ar(s,80,119,178,158,{c:RED});ar(s,380,119,282,158,{c:RED});return s},
bpskph(){const s=svg(460,130);ar(s,60,65,400,65,{c:MUT,d:'4 4'});ar(s,230,65,370,65,{w:3,c:ACC});ar(s,230,65,90,65,{w:3,c:RED});txt(s,370,42,'bit 1 = 0°',{b:true,c:ACC});txt(s,90,42,'bit 0 = 180°',{b:true,c:RED});txt(s,370,88,'+ carrier');txt(s,90,88,'− carrier (upside down)');return s},
qpskph(){const s=svg(560,240);const R=[['0','0','−135°'],['0','1','−45°'],['1','0','+135°'],['1','1','+45°']];['Q','I','phase'].forEach((t,i)=>bx(s,20+[0,45,90][i],30,[45,45,90][i],30,t,FY,{rx:0,b:true}));R.forEach((r,j)=>r.forEach((t,i)=>bx(s,20+[0,45,90][i],60+j*32,[45,45,90][i],32,t,'#fff',{rx:0})));
 const c=400,y=120;line(s,[[c-120,y],[c+120,y]],{c:'#ccc',d:'4 4'});line(s,[[c,15],[c,225]],{c:'#ccc',d:'4 4'});[[1,1,'11',ACC],[-1,1,'10',GRN],[-1,-1,'00',RED],[1,-1,'01','#8a5b00']].forEach(([a,b,t,k])=>{ar(s,c,y,c+a*68,y-b*68,{c:k,w:2.5});txt(s,c+a*88,y-b*84,'QI = '+t,{b:true,c:k})});return s},
dpskstep(){const s=svg(580,210),d=[1,0,1,1,0,1];let e=0;txt(s,40,40,'data b',{b:true});txt(s,40,100,'encoded d',{b:true});txt(s,40,160,'phase',{b:true});bx(s,90,84,34,32,'0',FP,{rx:4,b:true});txt(s,107,128,'start',{fs:10,c:MUT});txt(s,107,160,'0°');
 d.forEach((b,i)=>{const x=170+i*66;bx(s,x,24,34,32,b,FB,{b:true});const pe=e;e^=b;ar(s,x+17,57,x+17,82);ar(s,x-32,100,x-2,100,{c:RED});bx(s,x,84,34,32,e,FG,{b:true});txt(s,x+17,160,e?'180°':'0°',{b:!!b,c:b?RED:INK})});txt(s,320,194,'data 1 → FLIP the phase,   data 0 → KEEP the phase',{b:true});return s},
fskspec(){const s=svg(460,150);line(s,[[30,100],[430,100]]);[[110,'fs','bit 0 (space)',RED],[230,'fc','centre',MUT],[350,'fm','bit 1 (mark)',ACC]].forEach(([x,t,n,c],i)=>{line(s,[[x,100],[x,30]],{c,w:i===1?1.5:3,d:i===1?'4 3':''});txt(s,x,116,t,{b:true});txt(s,x,134,n,{c,fs:11})});ar(s,226,50,114,50,{c:GRN});ar(s,234,50,346,50,{c:GRN});txt(s,170,40,'−Δf',{c:GRN});txt(s,290,40,'+Δf',{c:GRN});return s},
mskphase(){const s=svg(540,220),b=[1,1,0,1,0,0];[-1,0,1,2].forEach(k=>{const y=140-k*50;line(s,[[70,y],[500,y]],{c:'#e1e5ec',w:1});txt(s,40,y,(k*90)+'°',{fs:11})});let v=0;const p=[[70,140]];b.forEach((k,i)=>{v+=k?1:-1;p.push([70+(i+1)*68,140-v*50]);txt(s,70+i*68+34,206,k,{b:true,c:k?ACC:RED,fs:14})});line(s,p,{c:ACC,w:3});p.forEach(q=>dot(s,q[0],q[1],RED));txt(s,290,14,'no jumps: the phase slides +90° for 1 and −90° for 0',{b:true});return s},
iad(){const s=svg(600,190);let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647-.5};const n=[],bits=[1,0,1];for(let x=0;x<=255;x+=3){const b=bits[Math.min(2,Math.floor(x/85))];n.push([25+x,75-(b?1:-1)*32+rnd()*38])}line(s,[[25,75],[285,75]],{c:'#ccc',w:1});line(s,n,{c:MUT,w:1.2});txt(s,155,140,'in: bits buried in noise',{b:true});
 bx(s,296,56,66,40,'∫ over//one bit',FY);ar(s,364,76,384,76);line(s,[[390,75],[585,75]],{c:'#ccc',w:1});bits.forEach((b,i)=>{const x=392+i*64,y=75-(b?1:-1)*46;line(s,[[x,75],[x+60,y],[x+60,75]],{c:ACC,w:2.2});dot(s,x+60,y,RED,5);txt(s,x+52,y+(b?-14:16),b,{b:true,c:RED})});txt(s,490,150,'out: clean ramps',{b:true});txt(s,300,172,'noise averages to about 0, signal keeps adding up. Sample at the END (red dot), then reset.',{fs:11.5});return s},
mfflip(){const s=svg(620,150);[['1. signal s(t)',x=>0,[[0,0],[70,-60],[70,0]],0,ACC],['2. flip: s(−t)',0,[[0,0],[0,0]],1,GRN],['3. shift by T: s(T−t) = h(t)',0,[],2,RED]].forEach(([t,,,i,c])=>{const x=70+i*210,b=100;ar(s,x-55,b,x+115,b,{c:MUT,w:1.2});line(s,[[x,b+6],[x,28]],{c:MUT,w:1.2});const p=i===0?[[x,b],[x+70,b-60],[x+70,b]]:i===1?[[x,b],[x,b],[x-50,b-60],[x-50,b]]:[[x,b],[x,b-60],[x+70,b]];if(i===1){p.length=0;p.push([x,b],[x-55,b-60],[x-55,b])}line(s,p,{c,w:2.6});txt(s,x+30,132,t,{b:true,c,fs:12});if(i!==1)txt(s,x+70,b+13,'T');if(i<2)txt(s,x+137,62,'→',{fs:26})});return s},
gs(){const s=svg(580,190);[[40,'s₂ = shadow on φ₁ + leftover'],[330,'leftover ÷ its length = φ₂']].forEach(([x,t],i)=>{const y=150;ar(s,x,y,x+200,y,{w:3,c:ACC});txt(s,x+205,y-12,'φ₁',{b:true,c:ACC});if(i===0){ar(s,x,y,x+130,y-100,{w:2.5});txt(s,x+60,y-72,'s₂',{b:true});line(s,[[x,y+6],[x+130,y+6]],{c:GRN,w:4});txt(s,x+65,y+22,'s₂₁ φ₁ (shadow)',{c:GRN,fs:11});ar(s,x+130,y,x+130,y-96,{c:RED,d:'5 4'});txt(s,x+136,y-50,'leftover',{c:RED,a:'start',fs:11})}else{ar(s,x,y,x,y-110,{w:3,c:RED});txt(s,x+16,y-104,'φ₂',{b:true,c:RED});line(s,[[x+12,y],[x+12,y-12],[x,y-12]],{w:1.2});txt(s,x+62,y-28,'90° apart',{fs:11})}txt(s,x+110,18,t,{b:true})});return s},
surprise(){const s=svg(520,190),d=[['p = 1','0 bits//(no surprise)',0],['p = 1/2','1 bit',1],['p = 1/4','2 bits',2],['p = 1/8','3 bits',3],['p = 1/16','4 bits//(big surprise)',4]];d.forEach(([a,b,n],i)=>{const x=30+i*98;el('rect',{x,y:150-n*28,width:56,height:n*28+2,fill:[FG,FB,FY,FO,FP][i],stroke:INK},s);txt(s,x+28,168,a,{b:true});txt(s,x+28,132-n*28,b,{fs:11})});return s},
sftree(){const s=svg(520,235);const N=[[260,20,'1.0'],[150,80,'0.6'],[370,80,'0.4'],[90,145,'x₁ 0.4'],[210,145,'x₂ 0.2'],[300,145,'x₃ 0.2'],[440,145,'0.2'],[395,205,'x₄ 0.1'],[485,205,'x₅ 0.1']],E=[[0,1,0],[0,2,1],[1,3,0],[1,4,1],[2,5,0],[2,6,1],[6,7,0],[6,8,1]];E.forEach(([a,b,l])=>{line(s,[[N[a][0],N[a][1]],[N[b][0],N[b][1]]]);txt(s,(N[a][0]+N[b][0])/2+(l?12:-12),(N[a][1]+N[b][1])/2-2,l,{b:true,c:RED,fs:14})});N.forEach(([x,y,t])=>bx(s,x-32,y-14,64,28,t,t[0]==='x'?FG:FY));txt(s,90,172,'00',{b:true,c:ACC});txt(s,210,172,'01',{b:true,c:ACC});txt(s,300,172,'10',{b:true,c:ACC});txt(s,395,229,'110',{b:true,c:ACC});txt(s,485,229,'111',{b:true,c:ACC});return s},
huff(){const s=svg(560,230),Y={x1:30,x4:70,x5:110,x2:155,x3:195};const L={x1:['x₁  0.4','00'],x4:['x₄  0.1','010'],x5:['x₅  0.1','011'],x2:['x₂  0.2','10'],x3:['x₃  0.2','11']};for(const k in Y){bx(s,10,Y[k]-14,70,28,L[k][0],FG);txt(s,104,Y[k]-9,L[k][1],{b:true,c:ACC})}
 const m=(x,xa,a,xb,b,t)=>{line(s,[[xa,a],[x,a],[x,b],[xb,b]],{w:2});const y=(a+b)/2;line(s,[[x,y],[x+40,y]],{w:2});bx(s,x+40,y-13,48,26,t,FY);txt(s,x-10,a-8,'0',{b:true,c:RED});txt(s,x-10,b-8,'1',{b:true,c:RED});return y};
 const A=m(150,80,70,80,110,'0.2'),C=m(290,80,30,238,A,'0.6'),B=m(290,80,155,80,195,'0.4');m(430,378,C,378,B,'1.0');txt(s,490,60,'read the code//from RIGHT to LEFT',{fs:11,c:MUT});return s},
word(){const s=svg(520,130);'1011100'.split('').forEach((b,i)=>bx(s,60+i*58,40,52,44,b,i<4?FB:FP,{b:true,fs:18}));txt(s,174,24,'k = 4 message bits',{b:true,c:ACC});txt(s,376,24,'n − k = 3 parity bits',{b:true,c:RED});txt(s,260,110,'one codeword, n = 7 bits',{b:true});return s},
synd(){const s=svg(560,200);[['sent  c','1011100',FB],['error  e','0000100',FP],['received  r','1011000',FY]].forEach(([t,b,f],j)=>{txt(s,60,36+j*48,t,{b:true});b.split('').forEach((k,i)=>bx(s,130+i*46,18+j*48,40,36,k,i===4&&j?FO:f,{b:true,fs:15}));if(j<2)txt(s,470,60+j*48,j?'=':'⊕',{fs:20})});txt(s,290,178,'syndrome s = 100 ≠ 000 → matches column 5 of H → bit 5 is wrong → flip it back',{fs:12,b:true});return s},
cycle(){const s=svg(520,120);[['1011100',30],['0111001',78]].forEach(([b,y],j)=>{b.split('').forEach((k,i)=>bx(s,100+i*46,y-16,40,32,k,j===0&&i===0||j===1&&i===6?FO:FB,{b:true}));txt(s,50,y,j?'shifted':'codeword',{b:true});});txt(s,465,54,'still a//codeword!',{c:GRN,b:true});return s},
state(){const s=svg(480,250),N={a:[80,125,'00'],b:[240,50,'10'],c:[240,200,'01'],d:[400,125,'11']};const e=(p,q,l,d,lx,ly)=>{line(s,[p,q],{arrow:true,w:1.8,c:d?RED:ACC,d:d?'6 4':''});txt(s,lx,ly,l,{b:true,c:d?RED:ACC})};e([102,114],[217,60],'11',1,150,74);e([232,73],[232,176],'10',0,214,125);e([250,177],[250,74],'00',1,268,125);e([217,190],[102,136],'11',0,150,178);e([263,60],[378,114],'01',1,332,74);e([378,136],[263,190],'01',0,332,178);
 el('path',{d:'M60,112 C20,80 20,170 58,140',fill:'none',stroke:ACC,'stroke-width':1.8,'marker-end':`url(#${s._ah})`},s);txt(s,18,125,'00',{b:true,c:ACC});el('path',{d:'M420,112 C465,80 465,170 422,140',fill:'none',stroke:RED,'stroke-width':1.8,'stroke-dasharray':'6 4','marker-end':`url(#${s._ah})`},s);txt(s,466,125,'10',{b:true,c:RED});
 for(const k in N){el('circle',{cx:N[k][0],cy:N[k][1],r:23,fill:FY,stroke:INK,'stroke-width':1.5},s);txt(s,N[k][0],N[k][1],N[k][2],{b:true,fs:14})}txt(s,240,240,'solid blue = input 0,  dashed red = input 1,  number on arrow = output',{fs:11.5});return s},
trellis(){const s=svg(640,250),st=['00','10','01','11'],nx={0:[[0,'00'],[1,'11']],1:[[2,'10'],[3,'01']],2:[[0,'11'],[1,'00']],3:[[2,'01'],[3,'10']]},X=i=>70+i*88,Y=k=>50+k*48,path=[0,1,2,1,3,2,0];st.forEach((t,k)=>txt(s,30,Y(k),t,{b:true}));
 let live=new Set([0]);for(let i=0;i<6;i++){const nl=new Set();live.forEach(k=>nx[k].forEach(([q],u)=>{if(i>=4&&u)return;nl.add(q);line(s,[[X(i),Y(k)],[X(i+1),Y(q)]],{c:'#b9c2d0',w:1.2,d:u?'5 4':''})}));live=nl}
 const inp=[1,0,1,1,0,0];for(let i=0;i<6;i++){const a=path[i],q=path[i+1],o=nx[a].find(z=>z[0]===q)[1];line(s,[[X(i),Y(a)],[X(i+1),Y(q)]],{c:RED,w:3.2});txt(s,(X(i)+X(i+1))/2,20,o,{b:true,c:RED,fs:14});txt(s,(X(i)+X(i+1))/2,226,'in '+inp[i],{fs:11})}for(let i=0;i<=6;i++)st.forEach((_,k)=>dot(s,X(i),Y(k),INK,3.5));txt(s,330,243,'thick red = the surviving path (decoded message 1011, then 00 to reset)',{fs:11.5});return s},
interleave(){const s=svg(600,180);['a','b','c'].forEach((r,j)=>[1,2,3,4].forEach((c,i)=>bx(s,30+i*44,25+j*42,40,36,r+c,[FY,FB,FG][j],{b:true})));txt(s,115,165,'write ROWS →',{b:true});ar(s,215,85,262,85);'a1 b1 c1 a2 b2 c2 a3 b3'.split(' ').forEach((t,i)=>bx(s,268+i*40,68,38,34,t,i>=3&&i<6?FP:'#fff',{b:true}));txt(s,405,52,'burst hits 3 bits in a row',{c:RED,b:true});txt(s,430,125,'but after de-interleaving, only ONE error//in each of rows a, b, c → easy to fix',{fs:12,b:true});txt(s,430,165,'send COLUMNS ↓',{b:true});return s},
pipe(){const s=svg(560,150);bx(s,90,40,380,64,'channel = a water pipe',FB,{fs:14,b:true});ar(s,20,72,86,72,{w:3});ar(s,472,72,540,72,{w:3});txt(s,280,24,'wider pipe = more bandwidth B',{c:ACC,b:true});txt(s,280,124,'cleaner water = higher S/N',{c:GRN,b:true});txt(s,280,142,'maximum flow = capacity C bits/s. Try to push more and errors appear.',{fs:11});return s}
};
function easy(host){const f=EZ[host.getAttribute('data-easy')];if(f)fig(host,f())}

function run(){document.querySelectorAll('[data-easy]').forEach(easy);document.querySelectorAll('[data-bd]').forEach(bd);document.querySelectorAll('[data-code]').forEach(code);document.querySelectorAll('[data-pm]').forEach(pm);
 document.querySelectorAll('[data-spec]').forEach(spec);document.querySelectorAll('[data-con]').forEach(con);document.querySelectorAll('[data-dm]').forEach(dm);document.querySelectorAll('[data-plot]').forEach(plot)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
