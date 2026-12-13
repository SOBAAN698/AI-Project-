/* charts.js - dependency-free SVG charts */
window.Charts=(function(){
const nice=m=>{const e=Math.pow(10,Math.floor(Math.log10(m/5))),f=m/5/e,s=(f<=1?1:f<=2?2:f<=5?5:10)*e;return[Math.ceil(m/s-1e-9)*s,Math.ceil(m/s-1e-9)]};
const COL=['#3b82f6','#f59e0b','#22c55e','#ef4444','#a78bfa'];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const wrap=(w,h,title,body)=>`<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="${esc(title)}"><text x="${w/2}" y="22" class="ct">${esc(title)}</text>${body}</svg>`;
function axes(w,h,m,max,ticks,yl,xl,fmt){let s='';
 for(let i=0;i<=ticks;i++){const v=max*i/ticks,y=h-m.b-(h-m.t-m.b)*i/ticks;s+=`<line x1="${m.l}" x2="${w-m.r}" y1="${y}" y2="${y}" class="gl"/><text x="${m.l-6}" y="${y+4}" class="tk" text-anchor="end">${fmt(v)}</text>`}
 s+=`<text x="14" y="${(h+m.t-m.b)/2}" class="al" transform="rotate(-90 14 ${(h+m.t-m.b)/2})" text-anchor="middle">${esc(yl)}</text><text x="${(w+m.l-m.r)/2}" y="${h-6}" class="al" text-anchor="middle">${esc(xl)}</text>`;return s}
function legend(names,x,y,colors){return names.map((n,i)=>`<g transform="translate(${x+i*Math.min(150,560/names.length)},${y})"><rect width="10" height="10" rx="2" fill="${colors[i%colors.length]}"/><text x="14" y="9" class="tk">${esc(n)}</text></g>`).join('')}
/* grouped vertical bars: series=[{name,values}] */
function bars(o){const w=o.w||560,h=o.h||360,m={l:56,r:16,t:56,b:o.rot?100:62},fmt=o.fmt||(v=>v),cols=o.colors||COL;
 const[max,nt]=o.max?[o.max,5]:nice(Math.max(...o.series.flatMap(s=>s.values))*1.05),n=o.labels.length,gw=(w-m.l-m.r)/n,bw=Math.min(46,gw*.8/o.series.length);let b=axes(w,h,m,max,nt,o.yLabel,o.xLabel,o.axFmt||(v=>+(+v).toFixed(3)));
 o.labels.forEach((l,i)=>{const cx=m.l+gw*(i+.5);o.series.forEach((s,j)=>{const v=s.values[i],bh=(h-m.t-m.b)*v/max,x=cx-bw*o.series.length/2+j*bw,y=h-m.b-bh;
  b+=`<rect class="bar" x="${x}" y="${y}" width="${bw-2}" height="${bh}" rx="3" fill="${o.pt?o.pt[i]:cols[j%cols.length]}"><title>${esc(l)} - ${esc(s.name)}: ${fmt(v)}</title></rect>`;
  if(o.series.length<3&&n<=10)b+=`<text x="${x+bw/2-1}" y="${y-4}" class="vl" text-anchor="middle">${fmt(v)}</text>`});
  b+=o.rot?`<text transform="translate(${cx},${h-m.b+12}) rotate(-35)" class="tk" text-anchor="end">${esc(l)}</text>`:`<text x="${cx}" y="${h-m.b+16}" class="tk" text-anchor="middle">${esc(l)}</text>`});
 if(o.series.length>1)b+=legend(o.series.map(s=>s.name),m.l,34,cols);return wrap(w,h,o.title,b)}
/* box plot: groups=[{label,s:{min,q1,median,q3,max,outliers}}] */
function box(o){const w=520,h=360,m={l:56,r:16,t:56,b:62},all=o.groups.flatMap(g=>[g.s.max,...g.s.outliers]),[max,nt]=nice(Math.max(...all)),gw=(w-m.l-m.r)/o.groups.length,Y=v=>h-m.b-(h-m.t-m.b)*v/max;
 let b=axes(w,h,m,max,nt,o.yLabel,o.xLabel,v=>+(+v).toFixed(1));
 o.groups.forEach((g,i)=>{const cx=m.l+gw*(i+.5),c=COL[i],s=g.s,tip=`${g.label}: min ${s.min}, Q1 ${s.q1}, median ${s.median}, Q3 ${s.q3}, max ${s.max}, n=${s.n}`;
  b+=`<g><title>${esc(tip)}</title><line x1="${cx}" x2="${cx}" y1="${Y(s.min)}" y2="${Y(s.max)}" stroke="${c}" stroke-width="2"/><rect x="${cx-40}" y="${Y(s.q3)}" width="80" height="${Y(s.q1)-Y(s.q3)}" fill="${c}" fill-opacity=".35" stroke="${c}" stroke-width="2" rx="3"/><line x1="${cx-40}" x2="${cx+40}" y1="${Y(s.median)}" y2="${Y(s.median)}" stroke="#fff" stroke-width="3"/>
  <line x1="${cx-14}" x2="${cx+14}" y1="${Y(s.min)}" y2="${Y(s.min)}" stroke="${c}" stroke-width="2"/><line x1="${cx-14}" x2="${cx+14}" y1="${Y(s.max)}" y2="${Y(s.max)}" stroke="${c}" stroke-width="2"/>${s.outliers.map(v=>`<circle cx="${cx}" cy="${Y(v)}" r="2.5" fill="${c}"/>`).join('')}</g><text x="${cx}" y="${h-m.b+16}" class="tk" text-anchor="middle">${esc(g.label)}</text>`});
 return wrap(w,h,o.title,b+legend(o.groups.map(g=>g.label),m.l,34,COL))}
/* heatmap: coolwarm-like diverging scale; annotate cells */
function heat(o){const n=o.labels.length,cs=o.cell||24,ml=o.ml||(o.small?90:240),mt=o.mt||(o.small?60:190),w=ml+n*cs+(o.small?20:70),h=mt+n*cs+(o.small?34:20),A=o.annot!==false;
 const col=v=>{if(o.seq){const t=Math.min(1,v/o.max);return `rgb(${Math.round(235-t*200)},${Math.round(242-t*140)},${Math.round(255-t*40)})`}const t=(v+1)/2,r=t<.5?59+t*2*(247-59):247-(t-.5)*2*(247-180),g=t<.5?76+t*2*(247-76):247-(t-.5)*2*(247-4),b=t<.5?192+t*2*(247-192):247-(t-.5)*2*(247-38);return `rgb(${r|0},${g|0},${b|0})`};
 let s=`<text x="${w/2}" y="20" class="ct" text-anchor="middle">${esc(o.title)}</text>`;
 o.labels.forEach((l,i)=>{s+=`<text x="${ml-6}" y="${mt+i*cs+cs/2+4}" class="tk" text-anchor="end">${esc(l)}</text>`;
  s+=o.small?`<text x="${ml+i*cs+cs/2}" y="${mt-8}" class="tk" text-anchor="middle">${esc(l)}</text>`:`<text transform="translate(${ml+i*cs+cs/2+4},${mt-6}) rotate(-60)" class="tk">${esc(l)}</text>`});
 o.matrix.forEach((r,i)=>r.forEach((v,j)=>{const dark=o.seq?v>o.max*.55:Math.abs(v)>.55;s+=`<rect x="${ml+j*cs}" y="${mt+i*cs}" width="${cs}" height="${cs}" fill="${col(v)}"><title>${esc(o.labels[i])} / ${esc(o.labels[j])}: ${o.seq?v:v.toFixed(2)}</title></rect>`+(A?`<text x="${ml+j*cs+cs/2}" y="${mt+i*cs+cs/2+(o.small?5:3)}" text-anchor="middle" class="hv${o.small?' big':''}" fill="${dark?'#fff':'#0f172a'}">${o.seq?v:v.toFixed(2).replace('0.','.').replace('-0.','-.')}</text>`:'')}));
 if(o.xTitle)s+=`<text x="${ml+n*cs/2}" y="${h-6}" class="al" text-anchor="middle">${esc(o.xTitle)}</text>`;
 if(o.yTitle)s+=`<text x="12" y="${mt+n*cs/2}" class="al" transform="rotate(-90 12 ${mt+n*cs/2})" text-anchor="middle">${esc(o.yTitle)}</text>`;
 return `<svg viewBox="0 0 ${w} ${h}" class="chart heat" style="min-width:${Math.min(w,o.small?260:w)}px" role="img" aria-label="${esc(o.title)}">${s}</svg>`}
return{bars,box,heat,COL}})();
