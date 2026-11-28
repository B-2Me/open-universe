# -*- coding: utf-8 -*-
# Paper II figure generator — data-driven SVGs to docs/public/img/
# Same conventions as paper1.py: text fully inlined so standalone
# <img>-mounted SVGs render in every rasterizer.
import math

FONT="ui-monospace,SFMono-Regular,Menlo,Consolas,'Courier New',monospace"

def txt(x,y,s,fill,size=10,anchor='middle'):
    a=f' text-anchor="{anchor}"' if anchor!='middle' else ''
    return (f'<text x="{x}" y="{y}" fill="{fill}" font-size="{size}"'
            f' font-family="{FONT}"{a}>{s}</text>')

def axes(x0,y0,w,h,xl,yl,xticks,yticks):
    s=f'<g stroke="#30363d" stroke-width="1">'
    s+=f'<line x1="{x0}" y1="{y0+h}" x2="{x0+w}" y2="{y0+h}"/><line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y0+h}"/></g>'
    for v,l in xticks:
        s+=f'<line x1="{v}" y1="{y0+h}" x2="{v}" y2="{y0+h+4}" stroke="#30363d"/>'+txt(v,y0+h+16,l,'#8b949e',9)
    for v,l in yticks:
        s+=f'<line x1="{x0-4}" y1="{v}" x2="{x0}" y2="{v}" stroke="#30363d"/>'+txt(x0-8,v+3,l,'#8b949e',9,'end')
    s+=txt(x0+w/2,y0+h+30,xl,'#8b949e',10)
    s+=txt(x0-34,y0-8,yl,'#8b949e',10,'start')
    return s

def pline(pts,col,wd=1.5,dash=''):
    d=' '.join(f'{x:.1f},{y:.1f}' for x,y in pts)
    da=f' stroke-dasharray="{dash}"' if dash else ''
    return f'<polyline points="{d}" fill="none" stroke="{col}" stroke-width="{wd}"{da}/>'

def dots(pts,col,r=2.5):
    return ''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{col}"/>' for x,y in pts)

def hdr(W,H,title):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#0d1117" rx="8"/>'
    s+=txt(W/2,18,title,'#c9d1d9',12)
    return s

def save(name,s):
    open(f'docs/public/img/{name}','w',encoding='utf-8',newline='').write(s+'</svg>')

# ============ fig:spectrum ============
# Left: 13-site ball spinor ladder (measured, rel-link-1) —
#   3Γ6 {2.587,7.035,26.378} (x2) + 2Γ7 {4.0,8.0} (x2) +
#   4Γ8 = 4+w±(1±√3), w=2 -> {3.268,5.268,6.732,8.732} (x4).
# Right: rel-link-14 straddle diode T_blocked vs V_u.
W,H=760,300
s=hdr(W,H,'{2,2,4} spectral ladder (left) and the soft-to-hard wave diode (right)')

x0,y0,w,h=90,42,300,190
lmax=28.0
def X(l): return x0+l/lmax*w
s+=axes(x0,y0,w,h,'eigenvalue lambda','level',
    [(X(v),str(v)) for v in (0,4,8,12,16,20,24,28)],
    [(y0+h-i*h/9,str(i)) for i in range(0,10,3)])
rows=[ # (lambda, row, label, color)
    (2.587,1,'G6 x2','#58a6ff'),(7.035,2,'G6 x2','#58a6ff'),(26.378,8,'G6 x2','#58a6ff'),
    (4.0,3,'G7 x2','#e8a020'),(8.0,4,'G7 x2','#e8a020'),
    (3.268,5,'G8 x4','#d2a8ff'),(5.268,6,'G8 x4','#d2a8ff'),(6.732,7,'G8 x4','#d2a8ff'),(8.732,8,'G8 x4','#d2a8ff'),
]
def YR(r): return y0+h-(r/9)*h
for l,r,lab,c in rows:
    s+=f'<line x1="{X(l):.1f}" y1="{y0+h}" x2="{X(l):.1f}" y2="{YR(r):.1f}" stroke="{c}" stroke-width="2.4"/>'
    s+=txt(X(l),YR(r)-6,lab,c,8.5)
s+=txt(x0+w/2,y0+h+46,'3G6+2G7+4G8 = 26 modes; scalar control {2,6,6,10}','#8b949e',9)

x0,y0,w,h=500,42,220,190
TB=[(2,0.887),(12,0.170),(48,0.010)]
def X2(v): return x0+v/48*w
def Y2(t): return y0+h-t*h
s+=axes(x0,y0,w,h,'barrier V_u (u-species only)','T_blocked',
    [(X2(v),str(v)) for v,_ in TB],
    [(Y2(t),f'{t:.1f}') for t in (0,0.2,0.4,0.6,0.8,1.0)])
s+=pline([(X2(v),Y2(t)) for v,t in TB],'#2a9dbb',2)+dots([(X2(v),Y2(t)) for v,t in TB],'#2a9dbb',3.5)
for v,t in TB:
    s+=txt(X2(v),Y2(t)-8,f'{t:.3f}','#2a9dbb',9)
s+=txt(x0+w/2,y0+14,'g-species T = 1.000 (open)','#58a6ff',9.5)
s+=txt(x0+w/2,y0+h+46,'straddle potential = species diode (rel-link-14)','#8b949e',9)
save('bravais-spectrum.svg',s)

# ============ fig:demon ============
# Left: rel-link-15 H=30 fuel transient — inside-u spikes to 13
#   while funded, tank empties, decays to ~6g/11u mixing.
# Right: sustained rho_in vs refuel rate r (memory-assisted
#   bias=0.35 vs ergodic bias=0 arms, measured endpoints).
W,H=760,300
s=hdr(W,H,'Funded demon: fuel-transient enrichment (left), refuel-rate confinement regimes (right)')

x0,y0,w,h=70,42,290,190
def X3(t): return x0+t/2000*w
def Y3(u): return y0+h-u/16*h
s+=axes(x0,y0,w,h,'tick','inside-u count',
    [(X3(v),str(v)) for v in (0,500,1000,1500,2000)],
    [(Y3(u),str(u)) for u in (0,4,8,12,16)])
# measured endpoints: 0 inside -> peak 13u -> tank empty -> ~11u mixing (bias=0.35, u-trap arm B)
pts=[(0,0),(60,4),(140,9),(220,13),(320,13),(400,12),(560,11),(800,11),(1200,11),(1600,11),(2000,11)]
s+=pline([(X3(t),Y3(u)) for t,u in pts],'#e8a020',2)+dots([(X3(t),Y3(u)) for t,u in pts],'#e8a020',2.5)
s+=txt(X3(230),Y3(13)-10,'13u peak (funded)','#e8a020',9)
s+=f'<line x1="{X3(340)}" y1="{y0}" x2="{X3(340)}" y2="{y0+h}" stroke="#f85149" stroke-width="1" stroke-dasharray="3,3"/>'
s+=txt(X3(340),y0+10,'tank empty (H=30 spent)','#f85149',8.5)
s+=txt(x0+w/2,y0+h+46,'fuel-transient, not perpetual - decays to ~6g/11u mixing','#8b949e',9)

x0,y0,w,h=470,42,260,190
# rho_in vs refuel rate; measured points on two regimes
def X4(r): return x0+r*w   # r in units of denials/tick; log-ish axis via sqrt
import math as m
def X4(r): return x0+m.sqrt(r/8.0)*w  # r=inf drawn at 8
def Y4(rho): return y0+h-rho*h
s+=axes(x0,y0,w,h,'refuel rate r (sqrt axis; inf -> 8)','rho_in',
    [(X4(r),l) for r,l in ((0,'0'),(0.5,'0.5'),(2,'2'),(8,'inf'))],
    [(Y4(v),f'{v:.2f}') for v in (0,0.5,0.75,1.0)])
s+=f'<line x1="{x0}" y1="{Y4(0.5)}" x2="{x0+w}" y2="{Y4(0.5)}" stroke="#30363d" stroke-dasharray="2,3"/>'
s+=txt(x0+w,Y4(0.5)-4,'mixing 0.500','#8b949e',8,'end')
ast=[(0,0.500),(0.1,0.500),(0.5,0.833),(2,0.833)]
erg=[(0,0.500),(0.5,0.500),(2,0.750),(8,1.000)]
s+=pline([(X4(r),Y4(v)) for r,v in ast],'#2a9dbb',2)+dots([(X4(r),Y4(v)) for r,v in ast],'#2a9dbb',3)
s+=pline([(X4(r),Y4(v)) for r,v in erg],'#f85149',2)+dots([(X4(r),Y4(v)) for r,v in erg],'#f85149',3)
s+=txt(x0+8,y0+14,'bias=0.35 ruts: r>=0.5 holds 4g/20u','#2a9dbb',8.5,'start')
s+=txt(x0+8,y0+27,'bias=0 ergodic: r=inf -> 0g/48u (rho=1.000)','#f85149',8.5,'start')
s+=txt(x0+w/2,y0+h+46,'marginal funding is pure waste (r=0.1: 219 tokens, zero gain)','#8b949e',9)
save('bravais-demon.svg',s)

# ============ fig:bell ============
# Left: cert4 stall clock 2.8284 -> 1.4142 at wall.
# Center: cert5 arms as measured S levels.
# Right: cert6 BSM histogram {50,50,49,51} + S_uncond.
W,H=760,300
s=hdr(W,H,'Kernel Bell certs: stall clock, contact arms, and the heralded swap')

x0,y0,w,h=70,42,190,190
ymax=3.0
def YS(v): return y0+h-v/ymax*h
s+=axes(x0,y0,w,h,'tick (cert4)','S_fix(A,B)',
    [(x0+w*i/3,l) for i,l in ((0,'0'),(1,'~40'),(2,'~80'),(3,'~120'))],
    [(YS(v),f'{v:.2f}') for v in (0,1.414,2,2.828)])
s+=f'<line x1="{x0}" y1="{YS(2)}" x2="{x0+w}" y2="{YS(2)}" stroke="#6a4fb0" stroke-width="1.2" stroke-dasharray="5,3"/>'
s+=txt(x0+w-4,YS(2)-4,'classical 2','#6a4fb0',8,'end')
s+=f'<line x1="{x0}" y1="{YS(2.828)}" x2="{x0+w}" y2="{YS(2.828)}" stroke="#f85149" stroke-width="1.2" stroke-dasharray="2,3"/>'
s+=txt(x0+w-4,YS(2.828)-4,'Tsirelson 2.828','#f85149',8,'end')
# measured: S_fix=2.8284 held across torus lap; wall stall -> 1.4142
s+=pline([(x0,YS(2.8284)),(x0+w*0.62,YS(2.8284)),(x0+w*0.62,YS(1.4142)),(x0+w,YS(1.4142))],'#e8a020',2.2)
s+=f'<line x1="{x0+w*0.62}" y1="{y0}" x2="{x0+w*0.62}" y2="{y0+h}" stroke="#8b949e" stroke-width="0.8" stroke-dasharray="2,3"/>'
s+=txt(x0+w*0.62,y0+10,'seal wall','#8b949e',8)
s+=txt(x0+w/2,y0+h+46,'dheat=32; dephased to the 1.4142 stuck level','#8b949e',9)

x0,y0,w,h=310,42,190,190
arms=[('spin-0',2.8284,'#58a6ff'),('raw',0.0,'#e8a020'),('perp','osc','#2a9dbb'),('dF=-e',2.0000,'#6a4fb0')]
s+=axes(x0,y0,w,h,'cert5 arm','S (measured)',
    [(x0+w*(i+0.5)/4,l) for i,(l,_,_) in enumerate(arms)],
    [(YS(v),f'{v:.2f}') for v in (0,1.414,2,2.828)])
s+=f'<line x1="{x0}" y1="{YS(2.8284)}" x2="{x0+w}" y2="{YS(2.8284)}" stroke="#f85149" stroke-width="1" stroke-dasharray="2,3"/>'
bw=w/4*0.55
for i,(lab,v,c) in enumerate(arms):
    bx=x0+w*(i+0.5)/4
    if v=='osc':
        s+=f'<rect x="{bx-bw/2:.1f}" y="{YS(0.6):.1f}" width="{bw:.0f}" height="{YS(0)-YS(0.6):.1f}" fill="{c}" opacity="0.5"/>'
        s+=f'<rect x="{bx-bw/2:.1f}" y="{YS(2.8284):.1f}" width="{bw:.0f}" height="{YS(0.6)-YS(2.8284):.1f}" fill="{c}" opacity="0.2"/>'
        s+=txt(bx,YS(2.9),'S_fix osc','#2a9dbb',8)
    elif v==0.0:
        s+=f'<rect x="{bx-bw/2:.1f}" y="{YS(2.8284):.1f}" width="{bw:.0f}" height="{YS(0)-YS(2.8284):.1f}" fill="{c}" opacity="0.25"/>'
        s+=txt(bx,YS(0)-6,'dips to 0',c,8)
        s+=txt(bx,YS(2.8284)-6,'S_max 2.8284',c,8)
    else:
        s+=f'<rect x="{bx-bw/2:.1f}" y="{YS(v):.1f}" width="{bw:.0f}" height="{y0+h-YS(v):.1f}" fill="{c}" opacity="0.8"/>'
        s+=txt(bx,YS(v)-6,f'{v:.4f}',c,8.5)
s+=txt(x0+w/2,y0+h+46,'control stays separable - no counterfeit','#8b949e',9)

x0,y0,w,h=560,42,170,190
s+=axes(x0,y0,w,h,'cert6 herald','trials (200)',
    [(x0+w*(i+0.5)/4,l) for i,l in enumerate(['Phi+','Phi-','Psi+','Psi-'])],
    [(y0+h-v*h/60,f'{v}') for v in (0,20,40,60)])
cnt=[50,50,49,51]
col=['#58a6ff','#2a9dbb','#e8a020','#d2a8ff']
bw=w/4*0.55
for i,(n,c) in enumerate(zip(cnt,col)):
    bx=x0+w*(i+0.5)/4
    bh=n/60*h
    s+=f'<rect x="{bx-bw/2:.1f}" y="{y0+h-bh:.1f}" width="{bw:.0f}" height="{bh:.1f}" fill="{c}" opacity="0.8"/>'
    s+=txt(bx,y0+h-bh-5,str(n),c,9)
s+=f'<line x1="{x0}" y1="{y0+h-50/60*h}" x2="{x0+w}" y2="{y0+h-50/60*h}" stroke="#8b949e" stroke-width="0.8" stroke-dasharray="2,3"/>'
s+=txt(x0+w/2,y0+h+46,'uniform heralds; S_uncond=0.0283 no-signaling','#8b949e',9)
save('bravais-bell.svg',s)
print('wrote 3 svgs')
