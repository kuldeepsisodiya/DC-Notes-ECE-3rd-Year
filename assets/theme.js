/* Dark mode by default. The button remembers the reader's choice. */
(function(){
const R=document.documentElement;let t='dark';try{t=localStorage.getItem('dc-theme')||'dark'}catch(e){}
R.dataset.theme=t;
document.addEventListener('DOMContentLoaded',function(){
 const b=document.createElement('button');b.className='theme';b.type='button';
 const show=()=>{const d=R.dataset.theme==='dark';b.textContent=d?'☀️ Light':'🌙 Dark';b.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode')};
 b.onclick=()=>{R.dataset.theme=R.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('dc-theme',R.dataset.theme)}catch(e){}show()};
 show();document.body.appendChild(b)});
})();
