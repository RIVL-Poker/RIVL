/* RIVL Training: charts shared by the postflop rooms (flop c-bet, pot odds & draws, river call-or-fold, the Back Room).
   Each function returns an HTML string; the look lives in postflop.css under the pv- prefix.
   - gauge(eq, need, opts): a half-dial of your equity, with the price a call needs marked on it.
   - evBars(rows): every option's EV as a bar from zero, so you see at a glance which play makes the most.
   - stack(segs, opts): a 100% bar split into parts, with a legend under it (range mix, range composition).
   - meter(value, stops): a track with a marker, for scales such as dry to very wet. */
(root=>{
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const clamp=x=>Math.max(0,Math.min(1,x));
  const pct=(x,d=0)=>(Math.round(x*100*10**d)/10**d).toFixed(d)+'%';

  // The dial runs from 0% on the left to 100% on the right. The part below the price is the losing zone.
  function gauge(eq,need,{label='YOUR EQUITY',digits=0,sub}={}){
    eq=clamp(eq);need=clamp(need);
    const R=80,CX=100,CY=96,pt=(f,r)=>{const a=Math.PI*(1-f);return [CX+r*Math.cos(a),CY-r*Math.sin(a)]};
    const arc=(a,b,r)=>{const [x1,y1]=pt(a,r),[x2,y2]=pt(b,r);return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`};
    const good=eq>=need,[n1x,n1y]=pt(need,R-15),[n2x,n2y]=pt(need,R+13),[lx,ly]=pt(need,R+24);
    const gap=eq-need,gapText=Math.abs(gap)<.0005?'exactly break-even':good?`${pct(gap,digits)} more than you need`:`${pct(-gap,digits)} short`;
    const anchor=need<.3?'end':need>.7?'start':'middle';
    return `<div class="pv-gauge ${good?'pv-good':'pv-bad'}" role="img" aria-label="${esc(label)} ${pct(eq,digits)}; a call needs ${pct(need,digits)}">
      <svg viewBox="0 -12 200 124" aria-hidden="true">
        <defs><linearGradient id="pvG${good?'g':'b'}" x1="0" x2="1"><stop offset="0" stop-color="${good?'#1f8a57':'#8e1d2a'}"/><stop offset="1" stop-color="${good?'#5fe0a0':'#ff6b6b'}"/></linearGradient></defs>
        <path d="${arc(0,1,R)}" class="pv-g-track"/>
        ${need>0?`<path d="${arc(0,need,R)}" class="pv-g-lose"/>`:''}${need<1?`<path d="${arc(need,1,R)}" class="pv-g-win"/>`:''}
        ${eq>0?`<path d="${arc(0,Math.max(eq,.004),R)}" class="pv-g-fill" stroke="url(#pvG${good?'g':'b'})"/>`:''}
        <line x1="${n1x.toFixed(2)}" y1="${n1y.toFixed(2)}" x2="${n2x.toFixed(2)}" y2="${n2y.toFixed(2)}" class="pv-g-need"/>
        <text x="${lx.toFixed(2)}" y="${Math.max(-4,Math.min(ly,104)).toFixed(2)}" text-anchor="${anchor}" class="pv-g-needtxt">NEED ${pct(need,digits)}</text>
      </svg>
      <div class="pv-g-read"><small>${esc(label)}</small><b>${pct(eq,digits)}</b><span>${esc(sub||gapText)}</span></div>
    </div>`;
  }

  // rows: [{label, ev (BB), grade:'g-best'|..., glyph, word, best, mine}]. Bars grow from zero, left for losses.
  function evBars(rows,{title='WHAT EACH PLAY IS WORTH',unit='BB',note}={}){
    const max=Math.max(.5,...rows.map(r=>Math.abs(r.ev))),neg=rows.some(r=>r.ev<-.05),zero=neg?50:0;
    const sign=x=>Math.abs(x)<.05?'0':(x>0?'+':'−')+Math.abs(x).toFixed(1);
    return `<div class="pv-ev${neg?' pv-ev-neg':''}"><div class="pv-ev-head"><span>${esc(title)}</span><span>EV vs folding</span></div>${rows.map(r=>{
      const w=Math.abs(r.ev)/max*(neg?50:100),left=r.ev<0?zero-w:zero;
      return `<div class="pv-ev-row ${r.grade||''}${r.best?' pv-best':''}${r.mine?' pv-mine':''}">
        <div class="pv-ev-label"><span>${esc(r.label)}</span>${r.mine?'<em>YOUR PICK</em>':''}</div>
        <div class="pv-ev-track">${neg?'<i class="pv-ev-zero"></i>':''}<span class="pv-ev-bar ${r.ev<-.05?'pv-loss':r.ev>.05?'pv-gain':'pv-flat'}" style="left:${left.toFixed(2)}%;width:${Math.max(w,.8).toFixed(2)}%"></span></div>
        <div class="pv-ev-val"><b>${sign(r.ev)} ${unit}</b>${r.word?`<span class="pv-ev-grade"><i>${esc(r.glyph||'')}</i>${esc(r.word)}</span>`:''}</div>
      </div>`}).join('')}${note?`<p class="pv-note">${esc(note)}</p>`:''}</div>`;
  }

  // segs: [{label, n, cls}] in order. A segment too narrow for its number shows it only in the legend.
  function stack(segs,{title,total,unit='',mark}={}){
    const sum=total||segs.reduce((a,s)=>a+s.n,0)||1;
    const shown=segs.filter(s=>s.n>0);
    return `<div class="pv-stack">${title?`<div class="pv-stack-head"><span>${esc(title)}</span>${unit?`<span>${esc(unit)}</span>`:''}</div>`:''}
      <div class="pv-stack-bar" role="img" aria-label="${esc(shown.map(s=>`${s.label} ${Math.round(100*s.n/sum)}%`).join(', '))}">${shown.map(s=>{const f=s.n/sum;
        return `<span class="${s.cls}${s.on?' pv-on':''}" style="flex:${s.n} 1 0">${f>=.09?`<b>${Math.round(100*f)}%</b>`:''}</span>`}).join('')}</div>
      <div class="pv-stack-key">${segs.map(s=>`<span class="${s.n?'':'pv-zero'}${s.on?' pv-on':''}"><i class="${s.cls}"></i>${esc(s.label)}<b>${s.count!=null?s.count:Math.round(100*s.n/sum)+'%'}</b></span>`).join('')}</div>
    </div>`;
  }

  // A labelled scale with one marker: value 0..1 along stops [[label], ...] spread evenly.
  function meter(value,stops,{title,cls=''}={}){
    return `<div class="pv-meter ${cls}">${title?`<div class="pv-stack-head"><span>${esc(title)}</span></div>`:''}
      <div class="pv-meter-track"><i style="left:${(clamp(value)*100).toFixed(1)}%"></i></div>
      <div class="pv-meter-stops">${stops.map(([l,on])=>`<span class="${on?'pv-on':''}">${esc(l)}</span>`).join('')}</div></div>`;
  }

  root.RivlViz={gauge,evBars,stack,meter,esc};
})(typeof window!=='undefined'?window:globalThis);
