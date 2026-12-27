'use strict';
const REPO='whitevolt2010/sales-app',$=i=>document.getElementById(i);
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k)if(x!=null)e.append(x);return e};
const won=n=>(n<0?'-':'')+'₩'+Math.abs(Math.round(n)).toLocaleString('ko-KR'),md=d=>+d.slice(5,7)+'월 '+ +d.slice(8)+'일';
const land=c=>{try{return new Intl.DisplayNames(['ko'],{type:'region'}).of(c)}catch{return c}};
let data=null,busy=false,pick=null;
async function text(){
  const o={cache:'no-store'};
  try{const r=await fetch(`https://api.github.com/repos/${REPO}/contents/sales.json?ref=data`,{...o,headers:{Accept:'application/vnd.github.raw+json'}});if(r.ok)return await r.text()}catch{}
  const r=await fetch(`https://raw.githubusercontent.com/${REPO}/data/sales.json?t=${Date.now()}`,o);if(!r.ok)throw Error('net');return r.text();
}
async function load(){
  if(busy)return;busy=true;$('re').textContent='확인 중';
  try{
    const t=await text();
    const d=JSON.parse(t);if(!data||d.t>=data.t)data=d;draw();
  }catch(e){$('when').className='sm warn';$('when').textContent=data?'지금은 새 숫자를 못 받았습니다. 아래는 마지막으로 받은 숫자입니다.':'인터넷 연결을 확인한 뒤 새로고침을 눌러 주세요.'}
  finally{busy=false;$('re').textContent='새로고침'}
}
function draw(){
  const d=data,app=$('app'),old=(Date.now()/1000-d.t)/60,c=i=>`var(--s${i%7})`;
  const at=new Date(d.t*1000).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});
  $('when').className='sm '+(old>60?'warn':'mu');$('when').textContent=old>60?`${at} 뒤로 새 숫자가 안 왔습니다. 맥북이 꺼져 있는지 봐 주세요.`:`${at}에 모은 숫자`;
  const last=d.days[d.days.length-1],sg=d.games.filter(g=>g.stores.some(s=>s.store==='스팀'));   // 색은 게임마다 고정(설정 파일 순서)
  const sum=x=>sg.reduce((a,g)=>{const v=g.days[x]||[0,0];return[a[0]+v[0],a[1]+v[1]]},[0,0]),ls=sum(last);
  const out=[el('section','hero',el('div','mu','최근 30일 판매액, 모든 스토어'),el('div','big num',won(d.d30)),el('div','mu','스토어 몫을 빼면 약 '+won(d.keep30)),
    el('div','two',el('div','',el('span','sm mu','최근 7일'),el('b','num',won(d.d7))),el('div','',el('span','sm mu','스팀 '+md(last)),el('b','num',ls[0]+'개 '+won(ls[1]*d.krw)))))];
  if(d.bad.length)out.push(el('p','warn sm',d.bad.join(', ')+' 숫자를 일부 못 받았거나 오래된 숫자입니다.'));
  if(d.unknown.length)out.push(el('p','warn sm','환율을 모르는 돈은 뺐습니다: '+d.unknown.join(', ')));
  const act=sg.filter(g=>d.days.some(x=>g.days[x])),max=Math.max(1,...d.days.map(x=>act.reduce((a,g)=>a+Math.max(0,(g.days[x]||[0])[0]),0)));
  const plot=el('div','plot'),info=el('div','sm');info.setAttribute('aria-live','polite');if(!d.days.includes(pick))pick=last;
  const say=()=>{info.replaceChildren(el('b','',md(pick)+' '),act.map(g=>{const v=g.days[pick]||[0,0];return`${g.name} ${v[0]}개 ${won(v[1]*d.krw)}`}).join(', '));for(const b of plot.children)b.setAttribute('aria-pressed',b.dataset.d===pick)};
  for(const x of d.days){
    const bar=el('div','bar');let n=0;for(const g of act){const v=Math.max(0,(g.days[x]||[0])[0]);if(!v)continue;n+=v;const i=el('i');i.style.cssText=`height:${v/max*115}px;background:${c(sg.indexOf(g))}`;bar.append(i)}
    const b=el('button','day',n?el('span','num',String(n)):null,bar,el('span','base num',String(+x.slice(8))));b.dataset.d=x;b.setAttribute('aria-label',`${md(x)} ${n}개`);b.onclick=()=>{pick=x;say()};plot.append(b)}
  const keys=el('div','key',...act.map(g=>{const s=el('span','dot');s.style.background=c(sg.indexOf(g));return el('span','',s,g.name)}));
  say();out.push(el('h2','','스팀 하루 판매 개수'),el('div','card',keys,plot,info,el('div','sm mu','환불을 뺀 수입니다. 날짜를 누르면 금액이 나옵니다.')));
  out.push(el('h2','','게임별 30일'));
  for(const g of [...d.games].sort((a,b)=>b.d30-a.d30)){
    const k=el('div','card',el('div','top',el('b','',g.name),el('b','num',won(g.d30))));
    for(const s of g.stores){
      const L=[];if(s.none)L.push(s.none);else{L.push(`${s.units}개 판매`);if(s.refund)L.push(`환불 ${s.refund}개는 뺀 수`);if(s.parts&&Object.keys(s.parts).length>1)L.push(Object.entries(s.parts).map(([a,b])=>`${a} ${b}개`).join(' + '));if(s.get!=null)L.push(`새로 받은 사람 ${s.get}명`);if(s.wish!=null)L.push(`찜 ${s.wish}명`);if(s.rev&&s.rev[0])L.push(`평가 ${s.rev[0]}개 중 추천 ${s.rev[1]}개`)}
      const q=s.lands?Object.entries(s.lands).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]):[],m=q.slice(0,5).map(x=>`${land(x[0])} ${x[1]}`);if(q.length>5)m.push(`그 밖 ${q.slice(5).reduce((a,x)=>a+x[1],0)}`);
      k.append(el('div','st',el('div','top',el('span','',s.store),s.until?el('span','sm mu num',md(s.until)+'까지'):null),el('div','sm mu',L.join(', ')),m.length?el('div','sm mu',m.join(', ')):null))}
    out.push(k)}
  for(const o of d.old)out.push(el('div','card',el('div','top',el('b','',o.name+' (예전 게임)'),el('b','num',won(o.won))),el('div','sm mu',o.store)));
  if(d.reviews.length){out.push(el('h2','','최근 스팀 평가'));for(const r of d.reviews)out.push(el('div','card',el('div','sm mu',`${r.game}, ${md(r.date)}, ${r.up?'추천':'비추천'}`),el('div','',r.text)))}
  out.push(el('h2','','숫자 보는 법'),el('p','sm mu',`맥북이 15분마다 모읍니다. 스팀은 미국 날짜라 하루쯤, 애플은 하루이틀, 구글은 며칠 늦게 숫자를 줍니다. 원화는 1달러 ${d.krw.toLocaleString('ko-KR')}원으로 바꾼 값이고, 7일 판매액은 스팀과 DLsite만 더했습니다. 스토어 몫은 스팀 30%, 구글 15%로 어림했습니다.`));
  app.replaceChildren(...out);
}
$('re').onclick=load;document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});setInterval(()=>{if(!document.hidden)load()},180000);load();
