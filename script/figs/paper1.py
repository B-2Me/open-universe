# -*- coding: utf-8 -*-
# Paper I figure generator — data-driven SVGs to docs/public/img/
import json, math

def axes(x0,y0,w,h,xl,yl,xticks,yticks):
    s=f'<g stroke="#30363d" stroke-width="1">'
    s+=f'<line x1="{x0}" y1="{y0+h}" x2="{x0+w}" y2="{y0+h}"/><line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y0+h}"/></g>'
    for v,l in xticks:
        s+=f'<line x1="{v}" y1="{y0+h}" x2="{v}" y2="{y0+h+4}" stroke="#30363d"/><text x="{v}" y="{y0+h+16}" fill="#8b949e" font-size="9" text-anchor="middle">{l}</text>'
    for v,l in yticks:
        s+=f'<line x1="{x0-4}" y1="{v}" x2="{x0}" y2="{v}" stroke="#30363d"/><text x="{x0-8}" y="{v+3}" fill="#8b949e" font-size="9" text-anchor="end">{l}</text>'
    s+=f'<text x="{x0+w/2}" y="{y0+h+30}" fill="#8b949e" font-size="10" text-anchor="middle">{xl}</text>'
    s+=f'<text x="{x0-34}" y="{y0-8}" fill="#8b949e" font-size="10">{yl}</text>'
    return s

def pline(pts,col,wd=1.5,dash=''):
    d=' '.join(f'{x:.1f},{y:.1f}' for x,y in pts)
    da=f' stroke-dasharray="{dash}"' if dash else ''
    return f'<polyline points="{d}" fill="none" stroke="{col}" stroke-width="{wd}"{da}/>'

def dots(pts,col,r=2.5):
    return ''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{col}"/>' for x,y in pts)

def hdr(W,H,title):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="monospace"><rect width="{W}" height="{H}" fill="#0d1117" rx="8"/>'
    s+=f'<text x="{W/2}" y="18" fill="#c9d1d9" font-size="12" text-anchor="middle">{title}</text>'
    return s

# ============ fig:odometer ============
W,H=760,300
s=hdr(W,H,'Two work-odometers, no state variables — phase clock (left) and banked strain (right)')

# LEFT: glide-probe phase-clock rate regimes (measured rates)
x0,y0,w,h=70,42,300,190
s+=axes(x0,y0,w,h,'tick regime','dphase/dt (/tick)',
    [(x0+w*0.05,'kick'),(x0+w*0.22,'decel'),(x0+w*0.66,'coast')],
    [(y0+h,'0'),(y0+h-0.75/0.8*h,'0.75')])
def yy(r): return y0+h-(r/0.8)*h
seg=[(x0,x0+0.10*w,0.75),(x0+0.10*w,x0+0.33*w,0.16),(x0+0.33*w,x0+w,0.03)]
col='#e8a020'
for a,b,r in seg:
    s+=pline([(a,yy(r)),(b,yy(r))],col,2)
    s+=f'<line x1="{b}" y1="{yy(r)}" x2="{b}" y2="{y0+h}" stroke="{col}" stroke-width="0.7" stroke-dasharray="2,3" opacity="0.5"/>'
s+=f'<text x="{x0+0.05*w}" y="{yy(0.75)-8}" fill="{col}" font-size="10" text-anchor="middle">+0.75</text>'
s+=f'<text x="{x0+0.22*w}" y="{yy(0.16)-8}" fill="{col}" font-size="10" text-anchor="middle">+0.16</text>'
s+=f'<text x="{x0+0.66*w}" y="{yy(0.03)-10}" fill="{col}" font-size="10" text-anchor="middle">±0.03 floor (200t true coast)</text>'
s+=f'<text x="{x0+w/2}" y="{y0+h+46}" fill="#58a6ff" font-size="9.5" text-anchor="middle">odometer of work done ON the body — uniform drift is free</text>'

# RIGHT: eos-well strain vs well depth + flat rho
x0,y0,w,h=450,42,280,190
sMean=[(512,801),(1024,2475),(2048,3750),(4096,4849)]
def X(d): return x0+(d-256)/4096*w
def Y(v): return y0+h-(v/5200)*h
s+=axes(x0,y0,w,h,'well anchor mass','sMean (banked fluxV)',
    [(X(d),str(d)) for d,_ in sMean],
    [(Y(v),str(v)) for v in (0,1600,3200,4800)])
s+=pline([(X(d),Y(v)) for d,v in sMean],'#2a9dbb',2)+dots([(X(d),Y(v)) for d,v in sMean],'#2a9dbb',3)
s+=f'<text x="{X(3100)}" y="{Y(4150)-10}" fill="#2a9dbb" font-size="9.5" text-anchor="middle">sMean 801→4849 (~x6 per x8)</text>'
yr=y0+h-27.5/5200*h
s+=f'<line x1="{x0}" y1="{yr}" x2="{x0+w}" y2="{yr}" stroke="#6a4fb0" stroke-width="1.6"/>'
s+=f'<text x="{x0+w-4}" y="{yr-6}" fill="#6a4fb0" font-size="9.5" text-anchor="end">rho flat 27–28 — no density lever</text>'
s+=f'<text x="{x0+w/2}" y="{y0+h+46}" fill="#58a6ff" font-size="9.5" text-anchor="middle">hysteretic: sSum 3.47M→4.94M on unload</text>'
s+='</svg>'
open('docs/public/img/moore26-odometer.svg','w',encoding='utf-8',newline='').write(s)

# ============ fig:circuit ============
W,H=760,300
s=hdr(W,H,'Conducted electrodynamics — Ohm, Kirchhoff, Bennett pinch')

# V-I panel (measured charge-circuit --mode=ohm --shift=1)
x0,y0,w,h=60,42,200,190
VI=[(256,20.93),(512,42.13),(1024,84.50),(2048,169.20)]
def X(v):return x0+v/2048*w
def Y(i):return y0+h-i/180*h
s+=axes(x0,y0,w,h,'V','I_drain',
    [(X(v),str(v)) for v,_ in VI],
    [(Y(i),str(i)) for i in (0,60,120,180)])
s+=pline([(X(v),Y(i)) for v,i in VI],'#e8a020',2)+dots([(X(v),Y(i)) for v,i in VI],'#e8a020',3)
s+=f'<text x="{x0+w/2}" y="{y0+14}" fill="#e8a020" font-size="9.5" text-anchor="middle">R = 12.1 const over 8x V (&lt;0.5%)</text>'

# R vs L panel
x0,y0,w,h=320,42,200,190
RL=[(2,4.0),(4,8.0),(6,12.1),(8,16.9)]
def X2(l):return x0+(l-1)/7*w
def Y2(r):return y0+h-r/18*h
s+=axes(x0,y0,w,h,'wire length L (links)','R = V/I',
    [(X2(l),str(l)) for l,_ in RL],
    [(Y2(r),str(r)) for r in (0,6,12,18)])
s+=pline([(X2(l),Y2(r)) for l,r in RL],'#2a9dbb',2)+dots([(X2(l),Y2(r)) for l,r in RL],'#2a9dbb',3)
s+=pline([(X2(2),Y2(4)),(X2(8),Y2(16))],'#6a4fb0',1,'4,3')
s+=f'<text x="{x0+w/2}" y="{y0+14}" fill="#2a9dbb" font-size="9.5" text-anchor="middle">R = 2L (dashed ideal)</text>'
s+=f'<text x="{x0+w/2}" y="{y0+h+46}" fill="#58a6ff" font-size="9.5" text-anchor="middle">Kirchhoff: 85.00 + 63.82 = 148.82 exact</text>'

# pinch log-log panel (measured --mode=pinch --shift=1)
x0,y0,w,h=580,42,160,190
PI=[(2977.4,136766.1),(5941.4,544595.7),(11872.0,2174422.3),(23731.6,8688658.9),(31744.0,15745024.0)]
def X3(i):return x0+(math.log10(i)-3.3)/(4.55-3.3)*w
def Y3(f):return y0+h-(math.log10(f)-5)/(7.3-5)*h
s+=axes(x0,y0,w,h,'I (log)','pinch F (log)',
    [(X3(v),f'{int(v)}') for v,_ in PI],
    [(Y3(1e5),'1e5'),(Y3(1e7),'1e7')])
s+=pline([(X3(i),Y3(f)) for i,f in PI],'#d2a8ff',2)+dots([(X3(i),Y3(f)) for i,f in PI],'#d2a8ff',3)
s+=f'<text x="{x0+w/2}" y="{y0+14}" fill="#d2a8ff" font-size="9.5" text-anchor="middle">log-log slope 2.00 = I^2</text>'
s+='</svg>'
open('docs/public/img/moore26-circuit.svg','w',encoding='utf-8',newline='').write(s)

# ============ fig:bell ============
W,H=760,300
s=hdr(W,H,'The conduit is a classical bulk wire — and conditioning is the only lever on S')

# left: E(theta) curves from committed results/bell JSONs
x0,y0,w,h=70,42,320,190
def X4(t):return x0+(t+128)/256*w
def Y4(e):return y0+h-(e+1)/2*h
s+=axes(x0,y0,w,h,'detuning theta (−128..128 = −π..π)','E(theta)',
    [(X4(t),str(t)) for t in (-128,-64,0,64,128)],
    [(Y4(e),str(e)) for e in (-1,-0.5,0,0.5,1)])
s+=f'<line x1="{x0}" y1="{Y4(0)}" x2="{x0+w}" y2="{Y4(0)}" stroke="#30363d" stroke-dasharray="2,3"/>'
def Ecurve(fi,col,label,lx,ly):
    d=json.load(open('results/bell/'+fi))
    pts=sorted(((int(k),v) for k,v in d['E'].items()),key=lambda p:p[0])
    return pline([(X4(t),Y4(e)) for t,e in pts],col,1.8)+dots([(X4(t),Y4(e)) for t,e in pts],col,2.5)+f'<text x="{lx}" y="{ly}" fill="{col}" font-size="9">{label}</text>'
s+=Ecurve('bellB-arm3-dt0.json','#2a9dbb','arm3: sawtooth S=2.000 (control)',x0+8,y0+12)
s+=Ecurve('bell-arm1.json','#e8a020','arm1: jitter carrier S=2.066',x0+8,y0+26)
s+=Ecurve('bellB-arm5-dt8.json','#d2a8ff','arm5 dt=8: tilted asym=+0.313',x0+8,y0+40)

# right: conditioning ladder (bell-remnant-switch ladder)
x0,y0,w,h=460,42,270,190
bars=[('uniform',1.842,'#2a9dbb'),('rand',1.860,'#2a9dbb'),('carrier',1.749,'#2a9dbb'),
      ('remnant',2.374,'#e8a020'),('remnant2',2.364,'#e8a020'),('full scan',3.732,'#f85149')]
ymax=4.0
def YB(v):return y0+h-v/ymax*h
s+=f'<g stroke="#30363d"><line x1="{x0}" y1="{y0+h}" x2="{x0+w}" y2="{y0+h}"/><line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y0+h}"/></g>'
for v,l in [(0,'0'),(2,'2'),(2.828,'2.83'),(4,'4')]:
    s+=f'<line x1="{x0-4}" y1="{YB(v)}" x2="{x0}" y2="{YB(v)}" stroke="#30363d"/><text x="{x0-8}" y="{YB(v)+3}" fill="#8b949e" font-size="9" text-anchor="end">{l}</text>'
s+=f'<line x1="{x0}" y1="{YB(2)}" x2="{x0+w}" y2="{YB(2)}" stroke="#6a4fb0" stroke-width="1.4" stroke-dasharray="5,3"/>'
s+=f'<text x="{x0+w}" y="{YB(2)-4}" fill="#6a4fb0" font-size="8.5" text-anchor="end">classical S=2</text>'
s+=f'<line x1="{x0}" y1="{YB(2.828)}" x2="{x0+w}" y2="{YB(2.828)}" stroke="#f85149" stroke-width="1.2" stroke-dasharray="2,3"/>'
s+=f'<text x="{x0+w}" y="{YB(2.828)-4}" fill="#f85149" font-size="8.5" text-anchor="end">Tsirelson 2.828</text>'
bw=w/len(bars)*0.6
for i,(lab,v,c) in enumerate(bars):
    bx=x0+w*(i+0.5)/len(bars)-bw/2
    s+=f'<rect x="{bx:.1f}" y="{YB(v):.1f}" width="{bw:.0f}" height="{y0+h-YB(v):.1f}" fill="{c}" opacity="0.85"/>'
    s+=f'<text x="{bx+bw/2:.1f}" y="{YB(v)-5:.1f}" fill="{c}" font-size="8.5" text-anchor="middle">{v}</text>'
    s+=f'<text x="{bx+bw/2:.1f}" y="{y0+h+13}" fill="#8b949e" font-size="8" text-anchor="middle">{lab}</text>'
s+=f'<text x="{x0+w/2}" y="{y0+h+30}" fill="#8b949e" font-size="9" text-anchor="middle">conditioned lift is attribution-clean (dep≈0.8–1.1); 0/6000 counterfeit</text>'
s+='</svg>'
open('docs/public/img/moore26-bell.svg','w',encoding='utf-8',newline='').write(s)
print('wrote 3 svgs')
