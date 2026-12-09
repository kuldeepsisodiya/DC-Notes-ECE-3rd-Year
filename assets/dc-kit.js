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
  if(n.k==='='){const lines=n.l.split('//');const L=Math.max(...lines.map(x=>x.length));n.w=Math.min(CW-14,Math.max(64,L*6.7+16));n.h=Math.max(36,lines.length*14+14)}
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
 for(const id in N){const n=N[id];
  if(n.k==='='){el('rect',{x:n.x-n.w/2,y:n.y-n.h/2,width:n.w,height:n.h,rx:4,fill:'#fff',stroke:INK,'stroke-width':1.5},s);txt(s,n.x,n.y,n.l)}
  else if(n.k==='>'){txt(s,n.x,n.y,n.l,{it:true,c:'#333'})}
  else{el('circle',{cx:n.x,cy:n.y,r:16,fill:'#fff',stroke:INK,'stroke-width':1.5},s);txt(s,n.x,n.y,n.k==='x'?'×':n.k==='+'?'Σ':n.l,{fs:n.k==='o'?10:17});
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

function run(){document.querySelectorAll('[data-bd]').forEach(bd);document.querySelectorAll('[data-code]').forEach(code);document.querySelectorAll('[data-pm]').forEach(pm);
 document.querySelectorAll('[data-spec]').forEach(spec);document.querySelectorAll('[data-con]').forEach(con);document.querySelectorAll('[data-dm]').forEach(dm);document.querySelectorAll('[data-plot]').forEach(plot)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
