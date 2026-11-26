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
  Gamma:'Γ',eta:'η',phi:'φ',psi:'ψ',omega:'ω'};
const SYM={approx:'≈',times:'×',cdot:'·',propto:'∝',le:'≤',leq:'≤',
  ge:'≥',geq:'≥',pm:'±',in:'∈',to:'→',bmod:' mod ',infty:'∞'};
function math2uni(m){
  let s=m;
  s=s.replace(/\\mathrm\{([^}]*)\}|\\text\{([^}]*)\}/g,(a,b,c)=>b||c);
  s=s.replace(/\\(alpha|beta|gamma|delta|eta|theta|lambda|nu|rho|sigma|tau|varphi|Delta|Gamma|phi|psi|omega)(?![a-zA-Z])/g,(a,g)=>GREEK[g]);
  s=s.replace(/\\(approx|times|cdot|propto|leq?|geq?|pm|in|to|bmod|infty)(?![a-zA-Z])/g,(a,c)=>SYM[c]);
  s=s.replace(/\\cos\b/g,'cos').replace(/\\,/g,'\u2009').replace(/\\[{}]/g,m=>m[1]);
  s=s.replace(/\^\{([^}]*)\}/g,'<sup>$1</sup>').replace(/\^(\w)/g,'<sup>$1</sup>');
  s=s.replace(/_\{([^}]*)\}/g,'<sub>$1</sub>').replace(/_(\w)/g,'<sub>$1</sub>');
  return `<span class="m">${s}</span>`;
}
function inline(s){
  s=ESC(s);
  s=s.replace(/\$([^$]+)\$/g,(a,m)=>math2uni(m));
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  s=s.replace(/\*([^*]+)\*/g,'<em>$1</em>');
  s=s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>');
  return s;
}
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
  if(/^- /.test(l)){html+='<ul>\n';inList=true;
    while(i<lines.length&&/^- /.test(lines[i])){
      const item=lines[i].slice(2);
      let cont=item;let j=i+1;
      while(j<lines.length&&lines[j]&&/^ {2}\S/.test(lines[j])&&!/^- /.test(lines[j])){cont+=' '+lines[j].trim();j++;}
      html+=`<li>${inline(cont)}</li>\n`;i=j;}
    html+='</ul>\n';inList=false;continue;}
  // paragraph: accumulate until blank/heading/list/table
  let para=l;let j=i+1;
  while(j<lines.length&&lines[j].trim()&&!/^(#{1,4} |---|[-|] )/.test(lines[j])
        &&!/^\|/.test(lines[j])){para+=' '+lines[j].trim();j++;}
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
