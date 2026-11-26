// build-ref-paper1.mjs — render docs/moore26-paper1.md into the
// self-contained ref-page format (docs/public/ref/moore26-paper1.html)
// in the moore26-rules house style.  Markdown subset + LaTeX->Unicode.
// Run: node script/rellink/build-ref-paper1.mjs
import {readFileSync,writeFileSync} from 'fs';
const SRC='docs/moore26-paper1.md',OUT='docs/public/ref/moore26-paper1.html';
const ESC=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// ---- LaTeX inline math -> styled Unicode ----
const GREEK={alpha:'α',beta:'β',gamma:'γ',delta:'δ',eta:'η',theta:'θ',
  lambda:'λ',nu:'ν',rho:'ρ',sigma:'σ',tau:'τ',varphi:'φ',Delta:'Δ',
  Gamma:'Γ',pi:'π',phi:'φ',psi:'ψ',omega:'ω'};
const SYM={approx:'≈',times:'×',cdot:'·',propto:'∝',le:'≤',leq:'≤',
  ge:'≥',geq:'≥',pm:'±',in:'∈',to:'→',bmod:' mod ',infty:'∞'};
function math2uni(m){
  let s=m;
  // escaped literals first — HTML entities survive the passes below
  s=s.replace(/\\_/g,'&#95;').replace(/\\\{/g,'&#123;')
     .replace(/\\\}/g,'&#125;').replace(/\\%/g,'&#37;');
  // commands BEFORE \mathrm-strip so \cdot\mathrm{age} can't glue into \cdotage
  s=s.replace(/\\(approx|times|cdot|propto|leq?|geq?|pm|in|to|bmod|infty)(?![a-zA-Z])/g,(a,c)=>SYM[c]);
  s=s.replace(/\\(alpha|beta|gamma|delta|eta|theta|lambda|nu|rho|sigma|tau|varphi|pi|Delta|Gamma|phi|psi|omega)(?![a-zA-Z])/g,(a,g)=>GREEK[g]);
  s=s.replace(/\\mathrm\{([^}]*)\}|\\text\{([^}]*)\}/g,(a,b,c)=>b||c);
  s=s.replace(/\\[,;:!]/g,'\u2009').replace(/\\ /g,' ')
     .replace(/\\cos\b/g,'cos').replace(/\\log\b/g,'log');
  s=s.replace(/\^\{([^}]*)\}/g,'<sup>$1</sup>').replace(/\^(\w)/g,'<sup>$1</sup>');
  s=s.replace(/_\{([^}]*)\}/g,'<sub>$1</sub>').replace(/_(\w)/g,'<sub>$1</sub>');
  s=s.replace(/[{}]/g,'');   // leftover LaTeX grouping braces ({:}, {=}, ...)
  return `<span class="m">${s}</span>`;
}
function inline(s){
  s=ESC(s);
  // stash code/math spans so * or _ inside them can't pair across tags
  const stash=[];
  const put=h=>{stash.push(h);return `\u0001${stash.length-1}\u0002`;};
  s=s.replace(/`([^`]+)`/g,(a,m)=>put(`<code>${m}</code>`));
  s=s.replace(/\$([^$]+)\$/g,(a,m)=>put(math2uni(m)));
  s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  s=s.replace(/\*([^*]+)\*/g,'<em>$1</em>');
  s=s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>');
  s=s.replace(/\u0001(\d+)\u0002/g,(a,n)=>stash[+n]);
  return s;
}
// ---- figures: inline SVG, house palette, data commit-anchored ----
const V={acc:'var(--acc)',good:'var(--good)',warn:'var(--warn)',
  bad:'var(--bad)',dim:'var(--dim)',edge:'var(--edge)',ink:'var(--ink)'};
const txt=(x,y,s,a='start',c=V.dim,sz=9)=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${c}" text-anchor="${a}" font-family="ui-monospace,Menlo,Consolas,monospace">${s}</text>`;
function figwrap(caption,...svgs){
  return `<figure class="panel" style="display:flex;flex-wrap:wrap;gap:1.6rem;align-items:flex-start">${svgs.join('')}`
    +`<figcaption style="flex-basis:100%;color:${V.dim};font-size:.82rem;margin-top:.4rem">${caption}</figcaption></figure>\n`;
}
function figOdometer(){ // §3.4/§6.4 — two one-way odometers
  const depths=['512','1024','2048','4096','unload'],sMean=[.80,2.48,3.75,4.85,null];
  const X=i=>60+i*70;
  const rhoY=160-27.5/60*120;   // ρ flat line, scaled to the y=160 axis
  let p=`<svg viewBox="0 0 400 178" width="400" height="178">`
    +txt(30,14,'eos-well — ρ flat while strain banks',undefined,V.ink,10)
    +`<line x1="46" y1="160" x2="380" y2="160" stroke="${V.edge}"/>`
    +`<line x1="46" y1="160" x2="46" y2="24" stroke="${V.edge}"/>`
    +`<rect x="46" y="${rhoY-2}" width="334" height="4" fill="${V.good}" fill-opacity=".35"/>`
    +`<line x1="46" y1="${rhoY}" x2="380" y2="${rhoY}" stroke="${V.good}" stroke-width="1.4"/>`
    +txt(376,rhoY-5,'ρ ≈ 27.5 free','end',V.good);
  sMean.forEach((s,i)=>{if(s==null)return;
    const top=160-s/6*120;
    p+=`<rect x="${X(i)-10}" y="${top}" width="20" height="${s/6*120}" fill="${V.warn}" fill-opacity=".75"/>`
      +txt(X(i),top+12,s+'k','middle','var(--bg)');});
  p+=depths.map((d,i)=>txt(X(i),172,d,'middle')).join('')
    +txt(390,36,'unload: sSum','end',V.bad)
    +txt(390,50,'3.47M → 4.94M','end',V.bad)
    +`<line x1="340" y1="140" x2="340" y2="60" stroke="${V.bad}" stroke-width="1.2" stroke-dasharray="3 3" marker-end="url(#ah)"/>`
    +`<defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="${V.bad}"/></marker></defs>`;
  p+='</svg>';
  const regs=[['kick',0.75,V.bad],['decel',0.16,V.warn],['coast',0.03,V.good]];
  const BW=r=>r/0.8*245;        // bar px scale — keeps value labels in frame
  const floorX=70+BW(0.03);
  let q=`<svg viewBox="0 0 400 178" width="400" height="178">`
    +txt(30,14,'glide-probe — phase rate is a work odometer',undefined,V.ink,10)
    +`<line x1="70" y1="150" x2="70" y2="24" stroke="${V.edge}"/>`
    +`<line x1="70" y1="150" x2="370" y2="150" stroke="${V.edge}"/>`
    +`<line x1="${floorX}" y1="24" x2="${floorX}" y2="150" stroke="${V.good}" stroke-dasharray="3 3"/>`;
  regs.forEach(([n,r,c],i)=>{
    const y=40+i*36;
    q+=txt(64,y+9,n,'end')
      +`<rect x="70" y="${y}" width="${BW(r)}" height="16" fill="${c}" fill-opacity=".8" rx="2"/>`
      +txt(70+BW(r)+6,y+11,'+'+r+'/tick',undefined,V.ink);});
  q+=txt(200,168,'uniform drift = free; only work advances the clock','middle')
    +txt(368,138,'late ±0.3–0.4 blips at zero disp = churn','end',V.dim,8);
  q+='</svg>';
  return figwrap('Fig. 1 — the dual-odometer boundary: eikonal confinement cannot move free-mass ρ (hop-slot pinned) while fluxV banks one-way strain (jumps on unload); the phase clock ticks only under work, settling to ±0.03/tick in true coast.',
    `<div>${p}</div>`,`<div>${q}</div>`);
}
function figCircuit(){ // §4 — Bennett pinch + Ohm wire profile
  const pts=[[2977,1.368e5],[5941,5.446e5],[11872,2.174e6],[23732,8.689e6],[31744,1.575e7]];
  const rev=[12231,2.236e6];
  const lx=i=>46+(Math.log10(i)-Math.log10(2.5e3))/(Math.log10(4e4)-Math.log10(2.5e3))*320;
  const ly=f=>160-(Math.log10(f)-5)/(Math.log10(2e7)-5)*132;
  let p=`<svg viewBox="0 0 400 178" width="400" height="178">`
    +txt(30,14,'junction pinch — |F| vs I (log-log)',undefined,V.ink,10)
    +`<line x1="46" y1="160" x2="370" y2="160" stroke="${V.edge}"/>`
    +`<line x1="46" y1="160" x2="46" y2="24" stroke="${V.edge}"/>`
    +`<line x1="${lx(2.8e3)}" y1="${ly(2.8e3**2*.0156)}" x2="${lx(4e4)}" y2="${ly(4e4**2*.0156)}" stroke="${V.dim}" stroke-dasharray="4 3"/>`
    +pts.map(([i,f])=>`<circle cx="${lx(i)}" cy="${ly(f)}" r="3.4" fill="${V.acc}"/>`).join('')
    +`<circle cx="${lx(rev[0])}" cy="${ly(rev[1])}" r="3.4" fill="none" stroke="${V.warn}" stroke-width="1.6"/>`
    +txt(lx(4e4),172,'I','end')+txt(50,34,'|F| /tick')
    +txt(196,60,'slope = 2.00',undefined,V.good)
    +txt(lx(rev[0])+7,ly(rev[1])+12,'reversed — still inward','start',V.warn,8);
  p+='</svg>';
  const prof=[1024,853,682,511,341,170,0];
  const X=x=>46+x/6*320, Y=v=>160-v/1024*132;
  let q=`<svg viewBox="0 0 400 178" width="400" height="178">`
    +txt(30,14,'wire profile — V = 1024 over 6 links (R = 2L)',undefined,V.ink,10)
    +`<line x1="46" y1="160" x2="370" y2="160" stroke="${V.edge}"/>`
    +`<line x1="46" y1="160" x2="46" y2="24" stroke="${V.edge}"/>`
    +`<polyline points="${prof.map((v,x)=>`${X(x)},${Y(v)}`).join(' ')}" fill="none" stroke="${V.acc}" stroke-width="1.6"/>`
    +prof.map((v,x)=>`<circle cx="${X(x)}" cy="${Y(v)}" r="3" fill="${V.acc}"/>`).join('')
    +txt(370,172,'x (links)','end')+txt(40,32,'V','end')
    +txt(210,80,'linear to ±1','middle',V.good);
  q+='</svg>';
  return figwrap('Fig. 2 — conducted electrodynamics: the Bennett Z-pinch is I²-exact (measured log-log slope 2.00, reversal-invariant); conduit resistance is linear in length (R = 2L, &lt;0.5%).',
    `<div>${p}</div>`,`<div>${q}</div>`);
}
function figBell(){ // §6.1 — six-arm S spectrum + internal-switch decay
  const arms=[['LHV (Arm 1)',2.066],['replay',1.603],['wire dt≤4',2.000],
              ['wire dt=8',3.373],['slab cut',2.000]];
  const X=s=>86+(s-1.2)/2.4*284;            // S∈[1.2,3.6] -> px
  let p=`<svg viewBox="0 0 400 178" width="400" height="178">`
    +txt(30,14,'S by arm — Bell bound vs Tsirelson',undefined,V.ink,10)
    +`<line x1="86" y1="152" x2="370" y2="152" stroke="${V.edge}"/>`;
  for(const[v,c]of[[2,'Bell 2'],[2*Math.SQRT2,'Tsirelson 2√2']]){
    p+=`<line x1="${X(v)}" y1="20" x2="${X(v)}" y2="152" stroke="${c==='Bell 2'?V.warn:V.bad}" stroke-width="1" stroke-dasharray="4 3"/>`
      +txt(X(v),164,c==='Bell 2'?'S = 2':'S = 2√2','middle',c==='Bell 2'?V.warn:V.bad);}
  for(const t of[1.2,1.5,2.5,3.5])
    p+=txt(X(t),164,t===2?'':t.toFixed(1),'middle');
  arms.forEach(([n,s],i)=>{
    const y=30+i*26,col=s>2.828?V.bad:(s>=2?V.good:V.dim);
    p+=txt(80,y+10,n,'end')
      +`<rect x="86" y="${y}" width="${X(s)-86}" height="14" fill="${col}" fill-opacity=".8" rx="2"/>`
      +txt(X(s)+6,y+10,s.toFixed(3),undefined,V.ink);});
  p+='</svg>';
  const tq=[[0,0],[60,.0068],[180,.0037],[400,.00004]];
  const X2=t=>40+t/400*320, Y2=i=>150-i/.008*120;
  let q=`<svg viewBox="0 0 400 178" width="400" height="178">`
    +txt(30,14,'internal switch — heat tap I(i:j)',undefined,V.ink,10)
    +`<line x1="40" y1="150" x2="364" y2="150" stroke="${V.edge}"/>`
    +`<line x1="40" y1="150" x2="40" y2="24" stroke="${V.edge}"/>`
    +`<polyline points="${tq.map(([t,i])=>`${X2(t)},${Y2(i)}`).join(' ')}" fill="none" stroke="${V.acc}" stroke-width="1.6"/>`
    +tq.map(([t,i])=>`<circle cx="${X2(t)}" cy="${Y2(i)}" r="3" fill="${V.acc}"/>`
      +txt(X2(t)+(i===0?8:0),Y2(i)-7,i||'0','middle',V.ink)).join('')
    +tq.map(([t])=>txt(X2(t),164,'T='+t,'middle')).join('')
    +txt(368,175,'T_past','end');
  q+='</svg>';
  return figwrap('Fig. 3 — Bell carrier attribution: spacelike arms bracket S = 2.000, the timelike conduit wire lifts to S = 3.373 (severable by the slab cut); the self-erasing shared past shows I(i:j) rising then decaying across T<sub>past</sub>.',
    `<div>${p}</div>`,`<div>${q}</div>`);
}
const FIGS={bell:figBell,circuit:figCircuit,odometer:figOdometer};
// ---- markdown subset -> html ----
let src=readFileSync(SRC,'utf8');
src=src.replace(/^---\n[\s\S]*?\n---\n/,'');      // strip frontmatter
src=src.replace(/^\n*# [\s\S]*?\n---\n/,'');       // strip title block (header renders it)
const lines=src.split('\n');
let html='',i=0,inList=false,inTable=false;
const closeBlocks=()=>{if(inList){html+='</ul>\n';inList=false;}
  if(inTable){html+='</table>\n';inTable=false;}};
while(i<lines.length){
  const l=lines[i];
  if(!l.trim()){closeBlocks();i++;continue;}
  if(l.startsWith('|')){
    const cells=l.split('|').slice(1,-1).map(c=>c.trim());
    if(cells.every(c=>/^[-:]+$/.test(c))){i++;continue;}   // separator row
    if(!inTable){html+='<table>\n';inTable=true;}
    const hdr=/^---+$/.test(lines[i+1]&&lines[i+1].trim())?'th':'td';
    // header row = row followed by separator
    const nextIsSep=lines[i+1]&&/^\|[\s\-:|]+\|$/.test(lines[i+1].trim());
    const tag=nextIsSep&&!inTable?'th':'td';
    html+='<tr>'+cells.map(c=>`<${nextIsSep?'th':'td'}>${inline(c)}</${nextIsSep?'th':'td'}>`).join('')+'</tr>\n';
    i++;continue;
  }
  closeBlocks();
  if(/^#{1,4} /.test(l)){
    const n=l.match(/^#+/)[0].length;
    if(n===1)html+=`<h1>${inline(l.slice(2))}</h1>\n`;
    else html+=`<h${n}>${inline(l.slice(n+1))}</h${n}>\n`;
    i++;continue;
  }
  if(/^---\s*$/.test(l)){html+='<hr>\n';i++;continue;}
  const fm=l.match(/^<!-- fig:(\w+) -->/);
  if(fm){if(FIGS[fm[1]])html+=FIGS[fm[1]]();i++;continue;}
  if(/^- /.test(l)){html+='<ul>\n';inList=true;
    while(i<lines.length&&/^- /.test(lines[i])){
      const item=lines[i].slice(2);
      let cont=item;let j=i+1;
      while(j<lines.length&&lines[j]&&/^ {2}\S/.test(lines[j])&&!/^- /.test(lines[j])){
        // wrapped-line join: a trailing '-' is a mid-word hyphen wrap
        cont+=(cont.endsWith('-')?'':' ')+lines[j].trim();j++;}
      html+=`<li>${inline(cont)}</li>\n`;i=j;}
    html+='</ul>\n';inList=false;continue;}
  // paragraph: accumulate until blank/heading/list/table
  let para=l;let j=i+1;
  while(j<lines.length&&lines[j].trim()&&!/^(#{1,4} |---|[-|] )/.test(lines[j])
        &&!/^\|/.test(lines[j])&&!/^<!-- /.test(lines[j])){
    para+=(para.endsWith('-')?'':' ')+lines[j].trim();j++;}
  if(/^\*\d/.test(l)||para.startsWith('*'))html+=`<p class="note">${inline(para)}</p>\n`;
  else html+=`<p>${inline(para)}</p>\n`;
  i=j;
}
closeBlocks();

const CSS=readFileSync('docs/public/ref/moore26-rules.html','utf8')
  .match(/<style>([\s\S]*?)<\/style>/)[1];
const page=`<!DOCTYPE html>
<!--
  The Lattice Ledger — moore26 Paper I (ref-page render)
  Generated from docs/moore26-paper1.md by script/rellink/build-ref-paper1.mjs
-->
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>The Lattice Ledger — moore26 Paper I</title>
<style>${CSS}
  .m { font-family: Georgia, "Times New Roman", serif; font-style: italic; }
  .m sub, .m sup { font-style: normal; font-size: .78em; }
  .note { color: var(--dim); font-style: italic; }
  a { color: var(--acc); }
  h1 { font-size: 1.9rem; }
  svg { max-width: 100%; height: auto; display: block; }
  hr { border: none; border-top: 1px solid var(--edge); margin: 2rem 0; }
  footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid var(--edge);
           color: var(--dim); font-size: .85rem; }
</style>
</head>
<body>
<div class="wrap">
<header>
  <h1>The Lattice Ledger</h1>
  <div class="sub">Emergent Thermodynamics, Conducted Fields, Optical
    Coherence &amp; Structural Locality Bounds in a Strictly Local
    Discrete Substrate</div>
  <div class="badges">
    <span class="badge">moore26 — 0.1 fm Moore/FCC substrate</span>
    <span class="badge g">Paper I — complete working draft</span>
    <span class="badge">rendered from moore26-paper1.md</span>
  </div>
</header>
${html}
<footer>
  Source of truth: <code>docs/moore26-paper1.md</code> — every number
  is commit-anchored in <code>results/</code> +
  <code>docs/moore26-findings.md</code> against <code>src/moore26.c</code>.
  Regenerate: <code>node script/rellink/build-ref-paper1.mjs</code>.
</footer>
</div>
</body>
</html>
`;
writeFileSync(OUT,page);
console.log('wrote',OUT,page.length,'bytes');
