# -*- coding: utf-8 -*-
# Paper V figure generator — data-driven SVGs to docs/public/img/
# Same conventions as paper1-4.py: text fully inlined so standalone
# <img>-mounted SVGs render in every rasterizer.
# All values are measured — bounds audit Ch2 eigenmode table
# (logs/probe_disp.c arm 3), W31a/W31b cert numbers (src/test_weyl.c).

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

# ============ fig A: c_EM = alpha^2 — measured eigenmode law ============
# bounds Ch2 (probe_disp.c): uniform-painted-alpha torus eigenmodes,
# two-exponential omega fit; plotted vs alpha^2 / sqrt(alpha) / alpha.
alpha=[1.0,0.9,0.8,0.7,0.6,0.5]
wk   =[0.9996,0.8088,0.6435,0.4827,0.3583,0.2366]  # measured n=1
s=hdr(760,300,'light-speed law — torus eigenmodes ω/k vs universal lapse α')
X0,Y0,W,H=90,40,560,190
def X(a):return X0+(a-0.5)/0.5*W
def Y(v):return Y0+H-v*H
xt=[(X(a),f'{a:.1f}') for a in alpha]
yt=[(Y(v),l) for v,l in zip((0,.25,.5,.75,1.0),('0','0.25','0.5','0.75','1.0'))]
s+=axes(X0,Y0,W,H,'lapse α','ω/k  (links/tick)',xt,yt)
import math
s+=pline([(X(a),Y(a*a)) for a in [0.5+i*0.005 for i in range(101)]],'#58a6ff',1.5)          # α² — kernel law
s+=pline([(X(a),Y(math.sqrt(a))) for a in [0.5+i*0.005 for i in range(101)]],'#30363d',1,'4,3') # √α — retracted v1 reading
s+=pline([(X(a),Y(a)) for a in [0.5+i*0.005 for i in range(101)]],'#30363d',1,'2,3')            # α — linear
s+=dots([(X(a),Y(v)) for a,v in zip(alpha,wk)],'#ffa657',3)
s+=txt(X0+100,Y0+14,'√α  (retracted centroid reading)','#8b949e',9)
s+=txt(X0+28,Y0+106,'α  (linear — ruled out ~2×)','#8b949e',9,'start')
s+=txt(X0+380,Y0+H-35,'α²  (bilateral handshake — forced, no γ dial)','#58a6ff',10)
s+=txt(X0+W-30,Y0+H-12,'measured ω/k (n̂=100, n=1)','#ffa657',9)
save('p5-figA-alpha2.svg',s)

# ============ fig B: Englert V^2+D^2 = 1 — W31b funding sweep ============
# cert arms: cold / self-funded / partial / full bath — V and D^2
# measured on the surviving path records, S>2.80 throughout.
arms=['cold','self','partial','full']
V =[1.000,1.000,0.573,0.001]
D2=[0.000,0.000,0.671,1.000]
s=hdr(760,300,'Englert complementarity — which-path funding sweep (W31b)')
X0,Y0,W,H=90,40,560,190
def X(i):return X0+40+i*(W-80)/3
def Y(v):return Y0+H-v*H
xt=[(X(i),a) for i,a in enumerate(arms)]
yt=[(Y(v),l) for v,l in zip((0,.25,.5,.75,1.0),('0','0.25','0.5','0.75','1.0'))]
s+=axes(X0,Y0,W,H,'arm-1 sensor funding','V, D²',xt,yt)
s+=pline([(X(i),Y(v)) for i,v in enumerate(V)],'#58a6ff',1.5)
s+=pline([(X(i),Y(v)) for i,v in enumerate(D2)],'#ffa657',1.5)
s+=pline([(X(i),Y(V[i]*V[i]+D2[i])) for i in range(4)],'#3fb950',1,'4,3')
s+=dots([(X(i),Y(v)) for i,v in enumerate(V)],'#58a6ff',3)
s+=dots([(X(i),Y(v)) for i,v in enumerate(D2)],'#ffa657',3)
s+=dots([(X(i),Y(V[i]*V[i]+D2[i])) for i in range(4)],'#3fb950',2)
s+=txt(X0+100,Y0+40,'visibility V','#58a6ff',10)
s+=txt(X0+W-190,Y0+40,'path info D²','#ffa657',10)
s+=txt(X0+W-190,Y0+16,'V²+D² = 1.000 every arm','#3fb950',10)
s+=txt(X0+W/2,Y0+H+46,'self-funded clicks (def=0) leave V=1 — only paid heat erases','#8b949e',9)
save('p5-figB-englert.svg',s)

# ============ fig C: branch-tag ports vs flux — W31a ============
# port0 = (1+cos Φ)/2 on the painted A_x ring holonomy
ph=[0,math.pi/4,math.pi/2,math.pi]
pn=['0','π/4','π/2','π']
p0=[1.000,0.854,0.500,0.000]   # measured port0 (the four gated APER arms)
s=hdr(760,300,'recombination ports — branch-tag interferometry (W31a)')
X0,Y0,W,H=90,40,560,190
def X(f):return X0+f/math.pi*W
def Y(v):return Y0+H-v*H
xt=[(X(f),l) for f,l in zip(ph,pn)]
yt=[(Y(v),l) for v,l in zip((0,.25,.5,.75,1.0),('0','0.25','0.5','0.75','1.0'))]
s+=axes(X0,Y0,W,H,'enclosed holonomy Φ','port0 weight',xt,yt)
s+=pline([(X(f),Y((1+math.cos(f))/2)) for f in [i*math.pi/100 for i in range(101)]],'#58a6ff',1.5)
s+=dots([(X(f),Y(v)) for f,v in zip(ph,p0)],'#ffa657',3.5)
for i,(f,v,l) in enumerate(zip(ph,p0,['1.000','0.854','0.500','0.000'])):
    dx,dy = (18,12) if i==0 else (0,-10)
    s+=txt(X(f)+dx,Y(v)+dy,l,'#ffa657',9)
s+=txt(X0+W/2,Y0+H+46,'V = 1.000 cold — bookkeeping port weights of indistinguishable paths','#8b949e',9)
save('p5-figC-ports.svg',s)

print('wrote p5-figA-alpha2.svg, p5-figB-englert.svg, p5-figC-ports.svg')
