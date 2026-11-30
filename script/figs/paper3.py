# -*- coding: utf-8 -*-
# Paper III figure generator — data-driven SVGs to docs/public/img/
# Same conventions as paper1.py/paper2.py: text fully inlined so
# standalone <img>-mounted SVGs render in every rasterizer.
# All values are measured (zeeman-*.mjs / cert8), not illustrative.
import math

FONT="ui-monospace,SFMono-Regular,Menlo,Consolas,'Courier New',monospace"

def esc(s):
    return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

def txt(x,y,s,fill,size=10,anchor='middle'):
    a=f' text-anchor="{anchor}"'
    return (f'<text x="{x}" y="{y}" fill="{fill}" font-size="{size}"'
            f' font-family="{FONT}"{a}>{esc(s)}</text>')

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

# ============ fig A: the forced coupling + Born convergence =========
# Left: three candidate field-strength measures across vb (measured
# live, GAUGE_MODE 4/5/6 — zeeman-measure.mjs).  Only |4-2vb|E_v is
# symmetric under the mandatory vb<->4-vb flip (the Z2 equivalence)
# AND is the link's own exchange quantum.
# Right: sequential S-G conditional law vs cos^2(theta/2): oracle
# (M3/M4), microstate-hash (M7), branch-norm (M9) — measured values.
W,H=760,300
s=hdr(W,H,'forced measure mu_eff = |4-2v_b|E_v (left) and the conditional law converging on Born (right)')

x0,y0,w,h=70,42,300,190
def X(v): return x0+(v+0.5)/5*w
def Y(e): return y0+h-e/36.0*h
s+=axes(x0,y0,w,h,'v_b (visons on link)','mu_eff',
    [(X(v),str(v)) for v in range(5)],
    [(Y(e),str(e)) for e in (0,8,16,24,32)])
m4=[32,16,0,16,32]; m5=[0,8,16,24,32]; m6=[32,24,16,8,0]
bw=w/5*0.26
for v,e in enumerate(m4):
    bx=X(v)-bw-2
    s+=f'<rect x="{bx:.1f}" y="{Y(e):.1f}" width="{bw:.0f}" height="{y0+h-Y(e):.1f}" fill="#58a6ff" opacity="0.85"/>'
for v,e in enumerate(m5):
    bx=X(v)
    s+=f'<rect x="{bx:.1f}" y="{Y(e):.1f}" width="{bw:.0f}" height="{y0+h-Y(e):.1f}" fill="#e8a020" opacity="0.85"/>'
for v,e in enumerate(m6):
    bx=X(v)+bw+2
    s+=f'<rect x="{bx:.1f}" y="{Y(e):.1f}" width="{bw:.0f}" height="{y0+h-Y(e):.1f}" fill="#d2a8ff" opacity="0.85"/>'
s+=txt(x0+w/2,y0+10,'m4 |4-2vb| (blue)  m5 vb (amber)  m6 4-vb (purple)','#8b949e',9)
# Z2 flip-pair symmetry marks at vb=1,3 and dead band at vb=2
s+=f'<rect x="{X(1)-bw-3:.1f}" y="{y0}" width="{2*bw+6:.0f}" height="{h}" fill="none" stroke="#58a6ff" stroke-dasharray="3,3"/>'
s+=f'<rect x="{X(3)-bw-3:.1f}" y="{y0}" width="{2*bw+6:.0f}" height="{h}" fill="none" stroke="#58a6ff" stroke-dasharray="3,3"/>'
s+=txt(X(2),y0-4,'vb=1 <-> vb=3 flip pair: only m4 reads them equal','#58a6ff',8.5)
s+=txt(x0+w/2,y0+h+46,'vb=2 is the unique neutral link — m4 dead band is physical','#8b949e',9)

x0,y0,w,h=490,42,240,190
def X2(t): return x0+t/90.0*w
def Y2(p): return y0+h-p*h
s+=axes(x0,y0,w,h,'angle between analyzers (deg)','P(repeat)',
    [(X2(t),str(t)) for t in (0,30,60,90)],
    [(Y2(p),f'{p:.1f}') for p in (0,0.25,0.5,0.75,1.0)])
born=[(X2(t),Y2(math.cos(math.radians(t)/2)**2)) for t in range(0,91,5)]
s+=pline(born,'#30363d',1.2,'4,3')
s+=txt(X2(78),Y2(0.60)-8,'cos^2(t/2)','#8b949e',9)
# measured series: theta = 0 / 60 / 90
M34=[(0,1.000),(60,0.775),(90,0.512)]   # M3/M4 oracle (zeeman-derived D5)
M7 =[(0,1.000),(60,0.760),(90,0.510)]   # M7 microstate hash (R3d/R3b)
M9 =[(0,1.000),(60,0.750),(90,0.500)]   # M9 branch-norm (cert8a/F1)
s+=pline([(X2(t),Y2(p)) for t,p in M34],'#e8a020',1.5)+dots([(X2(t),Y2(p)) for t,p in M34],'#e8a020',3)
s+=pline([(X2(t),Y2(p)) for t,p in M7],'#d2a8ff',1.5)+dots([(X2(t),Y2(p)) for t,p in M7],'#d2a8ff',3)
s+=pline([(X2(t),Y2(p)) for t,p in M9],'#3fb950',1.8)+dots([(X2(t),Y2(p)) for t,p in M9],'#3fb950',3)
s+=txt(x0+40,y0+14,'M3/4 oracle','#e8a020',9,'start')
s+=txt(x0+40,y0+28,'M7 microstate','#d2a8ff',9,'start')
s+=txt(x0+40,y0+42,'M9 branch-norm','#3fb950',9,'start')
s+=txt(x0+w/2,y0+h+46,'Born weight = Schmidt branch mass (M9, no formula)','#8b949e',9)
save('bravais-p3-coupling.svg',s)

# ============ fig B: the coherent eraser + decoherence =============
# Left: conditioned fringe y|bit0 = -cos(phi), y|bit1 = +cos(phi)
# (F2, V=1.00 measured at phi = 0,pi/2,pi,3pi/2); unconditioned flat;
# F3 inversion at phi=0 (one pre-rotate c0 hop, delta += pi);
# F5 bystander-decohered 0.000 at phi=0.
# Right: F4 singlet coincidence norm <E00^2+E08^2>: 0.000 at theta=0
# (product records) vs 1.000 at theta=pi/2 (conditioned states stay
# maximally entangled); single-wing marginal flat (no-signaling).
W,H=760,300
s=hdr(W,H,'coherent eraser: conditioned fringe, transport inversion, decoherence (left); singlet cert (right)')

x0,y0,w,h=70,42,300,190
def Xp(p): return x0+p/(2*math.pi)*w
def Yp(y): return y0+h/2-y*h/2.4
s+=axes(x0,y0,w,h,'waveplate phi','y | rec2 bit',
    [(Xp(t),f'{t/math.pi:.1f}pi') for t in (0,math.pi/2,math.pi,3*math.pi/2,2*math.pi)],
    [(Yp(v),f'{v:.1f}') for v in (-1,-0.5,0,0.5,1)])
s+=f'<line x1="{x0}" y1="{Yp(0):.1f}" x2="{x0+w}" y2="{Yp(0):.1f}" stroke="#30363d" stroke-dasharray="2,3"/>'
phs=[i*2*math.pi/80 for i in range(81)]
s+=pline([(Xp(p),Yp(-math.cos(p))) for p in phs],'#2a9dbb',1.4)
s+=pline([(Xp(p),Yp(math.cos(p))) for p in phs],'#e8a020',1.4)
# measured F2 points (V=1.00)
F2b0=[(0,-1.000),(math.pi/2,0.000),(math.pi,1.000),(3*math.pi/2,0.000)]
F2b1=[(0,1.000),(math.pi/2,0.000),(math.pi,-1.000),(3*math.pi/2,0.000)]
s+=dots([(Xp(p),Yp(v)) for p,v in F2b0],'#2a9dbb',3.5)
s+=dots([(Xp(p),Yp(v)) for p,v in F2b1],'#e8a020',3.5)
s+=txt(Xp(1.25*math.pi),Yp(-0.85),'y|bit0 = -cos f','#2a9dbb',9,'start')
s+=txt(Xp(1.25*math.pi),Yp(0.95),'y|bit1 = +cos f','#e8a020',9,'start')
# F3 inversion marker at phi=0 (bit0: -1.00 -> +1.00)
s+=f'<circle cx="{Xp(0):.1f}" cy="{Yp(1.0):.1f}" r="5.5" fill="none" stroke="#3fb950" stroke-width="1.6"/>'
s+=txt(Xp(0)+12,Yp(0.82),'F3: +1 c0 hop','#3fb950',8.5,'start')
s+=txt(Xp(0)+12,Yp(0.94),'inverts (dd=pi)','#3fb950',8.5,'start')
# F5 decohered point at phi=0
s+=f'<rect x="{Xp(0)-3:.1f}" y="{Yp(0)-3:.1f}" width="6" height="6" fill="none" stroke="#f85149" stroke-width="1.6"/>'
s+=txt(Xp(0)+12,Yp(0.10),'F5: bystander','#f85149',8.5,'start')
s+=txt(Xp(0)+12,Yp(0.22),'resolved->flat','#f85149',8.5,'start')
s+=txt(x0+w/2,y0+h+46,'V = 1.00 conditioned; unconditioned flat ~0.07 (Born mass asymmetry)','#8b949e',9)

x0,y0,w,h=500,42,220,190
def Yq(v): return y0+h-v*h/1.2
s+=axes(x0,y0,w,h,'waveplate theta on the record link','<E00^2+E08^2>',
    [(x0+w*0.25,'t=0'),(x0+w*0.75,'t=pi/2')],
    [(Yq(v),f'{v:.1f}') for v in (0,0.4,0.8,1.2)])
bw=w*0.22
s+=f'<rect x="{x0+w*0.25-bw/2:.1f}" y="{Yq(0.001):.1f}" width="{bw:.0f}" height="{max(1.0,y0+h-Yq(0.001)):.1f}" fill="#8b949e" opacity="0.85"/>'
s+=f'<rect x="{x0+w*0.75-bw/2:.1f}" y="{Yq(1.0):.1f}" width="{bw:.0f}" height="{y0+h-Yq(1.0):.1f}" fill="#3fb950" opacity="0.85"/>'
s+=txt(x0+w*0.25,Yq(0.06),'0.000','#8b949e',9)
s+=txt(x0+w*0.75,Yq(1.0)-8,'1.000','#3fb950',9)
s+=txt(x0+w*0.25,y0+12,'product records','#8b949e',9)
s+=txt(x0+w*0.75,y0+12,'conditioned stays','#3fb950',9)
s+=txt(x0+w*0.75,y0+24,'max-entangled','#3fb950',9)
s+=txt(x0+w/2,y0+h+46,'single-wing marginal |y| = 0.000 at all phi (no-signaling cert)','#8b949e',9)
save('bravais-p3-eraser.svg',s)
print('wrote 2 svgs')
