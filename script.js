(()=>{const b=document.getElementById('copy');b.addEventListener('click',()=>{const fail=()=>b.textContent='Copy did not work, use Contact';
try{navigator.clipboard.writeText('vyrogames12@gmail.com').then(()=>b.textContent='Copied',fail)}catch(e){fail()}});
const names={brief:'Checklist',faq:'Questions',s0:'Chapter 1',s1:'Chapter 2',s2:'Chapter 3',s3:'Chapter 4',top:'Intro',say:'Manifesto',offer:'Services','work-1':'Scene 01','work-2':'Scene 02','work-3':'Scene 03',approach:'Process',contact:'Contact'},hud=document.getElementById('hud'),label=document.getElementById('scene'),tc=document.getElementById('tc');
const up=()=>{const k=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);hud.style.setProperty('--p',k);tc.textContent=String(Math.round(k*100)).padStart(2,'0')+'%';
document.querySelectorAll('section').forEach(e=>{const r=e.getBoundingClientRect();if(r.top<=innerHeight/2&&r.bottom>innerHeight/2)label.textContent=names[e.id]})};
addEventListener('scroll',up,{passive:true});up()})();
// statement words light up as you scroll (runs even if the 3D library fails)
(()=>{const h=document.querySelector('#say h2'),words=[];
[...h.childNodes].forEach(n=>{const hot=n.nodeType===1;n.textContent.split(/\s+/).filter(Boolean).forEach(w=>{const s=document.createElement('span');s.textContent=w;if(hot)s.className='h';words.push(s)})});
h.textContent='';words.forEach(s=>h.append(s,' '));
const lit=()=>{const r=h.getBoundingClientRect(),k=(innerHeight*.9-r.top)/(innerHeight*.65);words.forEach((s,i)=>s.classList.toggle('on',i<k*words.length))};
addEventListener('scroll',lit,{passive:true});lit()})();
(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('seen',e.isIntersecting)),{threshold:.3});
document.querySelectorAll('.chap,#offer li,#approach li,.cards li,details').forEach(e=>io.observe(e))})();
(()=>{const w=document.querySelector('.word');if(!w)return;
const fit=()=>{if(!w.offsetWidth)return;w.style.fontSize='100px';const n=[...w.children].reduce((a,c)=>a+c.offsetWidth,0);if(n)w.style.fontSize=Math.min(100*w.offsetWidth*.96/n,innerHeight*.42)+'px'};
addEventListener('resize',fit);addEventListener('hashchange',()=>setTimeout(fit,800));document.fonts&&document.fonts.ready.then(fit);fit()})();
