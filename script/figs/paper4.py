# -*- coding: utf-8 -*-
# Paper IV figure generator — data-driven SVGs to docs/public/img/
# Same conventions as paper1-3.py: text fully inlined so standalone
# <img>-mounted SVGs render in every rasterizer.
# All values are measured (dirac-minimal.mjs census, the WASM
# ltRate/coh per-tick run, dirac-defect-mass.mjs cell B) — not
# illustrative.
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

# ============ fig A: Weyl-doubling census (dirac-minimal.mjs cell A) =========
# 3 arms, same cycle-monodromy census (41^3 k-mesh).  Species count is
# stencil geometry, not scheduling.
s=hdr(760,290,'stencil census — Weyl nodes per arm (41^3 mesh, cycle monodromy)')
x0,y0,w,h=70,48,640,160
def Yb(v): return y0+h-v*h/120.0
arms=[('A1 FCC 6-axis',112,56,'centered'),('A2 bipartite cubic',16,8,'centered'),
      ('A3 half-step',2,1,'drift (0.5,0.5,0.542)/cyc')]
s+=axes(x0,y0,w,h,'arm','Weyl nodes',[(x0+w*(i+0.5)/3,arms[i][0].split()[0]) for i in range(3)],
        [(Yb(v),f'{v}') for v in (0,30,60,90,120)])
bw=w*0.16
for i,(name,n,np_,fr) in enumerate(arms):
    xc=x0+w*(i+0.5)/3
    col='#3fb950' if i==1 else '#8b949e'
    s+=f'<rect x="{xc-bw/2:.1f}" y="{Yb(n):.1f}" width="{bw:.0f}" height="{y0+h-Yb(n):.1f}" fill="{col}" opacity="0.85"/>'
    s+=txt(xc,Yb(n)-8,f'{n} ({np_}+/{n-np_}-)',col,10)
    s+=txt(xc,y0+h+42,name,'#8b949e',9)
    s+=txt(xc,y0+h+54,fr,'#8b949e' if i!=2 else '#f85149',8.5)
s+=txt(x0+w/2,y0+h+68,'A2 chosen: 16 isotropic nodes, strict 1 link/tick, centered frame','#3fb950',9)
s+=txt(x0+w/2,y0+h+80,'A3 hits the N-N floor (2) only with a drifting frame','#8b949e',9)
save('bravais-p4-census.svg',s)

# ============ fig B: pointwise discrete 1/gamma (WASM, k=2pi/16 eigenpacket) =========
# |coh| steps through the 3-tick split-step cycle (M^2 S_x M); ltRate
# tracks |coh|*restRate POINTWISE — linear, not quadratic.
s=hdr(760,300,'moving eigenpacket — |coh| and ltRate over the 3-tick cycle')
x0,y0,w,h=70,48,300,170
coh=[0.9568,0.8947,0.8947,0.9568,0.8947,0.8948]
lrt=[64.190,60.008,60.000,64.154,59.980,59.976]   # M/t per tick
REST=67.069
def Xc(t): return x0+w*(t+0.5)/6
def Yc(v): return y0+h-(v-0.85)*h/0.15
s+=axes(x0,y0,w,h,'tick (cycle repeats)','|coh|',[(Xc(t),f'{t+1}') for t in range(6)],
        [(Yc(v),f'{v:.2f}') for v in (0.85,0.90,0.95,1.00)])
s+=pline([(Xc(t),Yc(v)) for t,v in enumerate(coh)],'#2a9dbb',1.4)
s+=dots([(Xc(t),Yc(v)) for t,v in enumerate(coh)],'#2a9dbb',3.5)
s+=txt(Xc(0)+6,Yc(0.9568)-8,'stroboscopic boundary: 1/γ = 0.9569','#2a9dbb',8.5,'start')
s+=txt(Xc(4),Yc(0.8947)+14,'off-ticks 0.8947 (M rotates t_y,t_z by 2mu)','#8b949e',8.5,'middle')
x1=x0+w+80
def Yl(v): return y0+h-(v-58)*h/12.0
s+=axes(x1,y0,w,h,'tick','ltRate (M/t)',[(x1+w*(t+0.5)/6,f'{t+1}') for t in range(6)],
        [(Yl(v),f'{v:.0f}') for v in (58,60,62,64,66,68)])
s+=f'<line x1="{x1}" y1="{Yl(REST):.1f}" x2="{x1+w}" y2="{Yl(REST):.1f}" stroke="#e8a020" stroke-dasharray="4,3"/>'
s+=txt(x1+w-4,Yl(REST)-4,f'rest clock {REST:.2f}','#e8a020',8.5,'end')
s+=pline([(x1+w*(t+0.5)/6,Yl(v)) for t,v in enumerate(lrt)],'#3fb950',1.4)
s+=dots([(x1+w*(t+0.5)/6,Yl(v)) for t,v in enumerate(lrt)],'#3fb950',3.5)
s+=txt(x0+w/2,y0+h+62,'64.19/67.07 = 0.957 boundary tick','#c9d1d9',9)
s+=txt(x1+w/2,y0+h+62,'60.00/67.07 = 0.895 off-ticks; cyc avg 0.9153 vs 0.9154 pred','#c9d1d9',9)
save('bravais-p4-ltgamma.svg',s)

# ============ fig C: mass-as-medium linearity (dirac-defect-mass.mjs cell B) =========
# -iTx bath: FFT peak of n_L(t) at w = 2*m_eff = pi*rho_d.
# bare Tx control rings at frequencies that miss the line.
s=hdr(760,300,'mass-as-medium — FFT clock peak vs defect density rho_d')
x0,y0,w,h=90,48,600,170
def Xm(r): return x0+w*r/0.25
def Ym(v): return y0+h-v*h/0.80
s+=axes(x0,y0,w,h,'rho_d (site-defect density)','clock FFT peak w',
        [(Xm(r),f'{r:.2f}') for r in (0,0.05,0.10,0.15,0.20,0.25)],
        [(Ym(v),f'{v:.1f}') for v in (0,0.2,0.4,0.6,0.8)])
s+=pline([(Xm(r),Ym(math.pi*r)) for r in [i/400 for i in range(101)]],'#e8a020',1.4,'5,3')
s+=txt(Xm(0.225),Ym(math.pi*0.225)+14,'w = 2*m_eff = pi*rho_d','#e8a020',9,'middle')
# measured -iTx rows: (rho, w_meas) — top FFT peak; rho=0.2 uses the
# top-3 bracket value 0.597 (true freq off the DC bin)
itx=[(0.02,0.0628),(0.05,0.1571),(0.10,0.3142),(0.20,0.597)]
s+=dots([(Xm(r),Ym(v)) for r,v in itx],'#3fb950',4)
# bare Tx control peaks (measured, same runs)
tx=[(0.02,0.1571),(0.05,0.3142),(0.10,0.4398),(0.20,0.0314)]
s+=dots([(Xm(r),Ym(v)) for r,v in tx],'#f85149',4)
s+=txt(Xm(0.015),Ym(0.74),'-iTx bath (det=+1): linear, Poisson-additive','#3fb950',9,'start')
s+=txt(Xm(0.015),Ym(0.66),'bare Tx (det=-1): rings, misses the law','#f85149',9,'start')
s+=txt(Xm(0.20),Ym(0.50),'rho=0.2: true freq in top-3 bracket','#8b949e',8.5,'middle')
s+=txt(Xm(0.20),Ym(0.44),'(0.597 vs 0.622 pred)','#8b949e',8.5,'middle')
s+=txt(x0+w/2,y0+h+46,'supercell control opens NO band gap: min edge-gap = 0.0000 (dark subspace)','#8b949e',9)
save('bravais-p4-mass.svg',s)
print('wrote 3 svgs')
