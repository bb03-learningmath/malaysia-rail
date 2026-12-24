import json, math, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Rectangle
from matplotlib.lines import Line2D
import matplotlib.patheffects as pe
from matplotlib.transforms import ScaledTranslation
P={ # lat, lon (approximate)
'JB':(1.463,103.764),'Skudai':(1.537,103.66),'Kempas Baru':(1.548,103.712),'Kulai':(1.66,103.60),'Kluang':(2.030,103.318),'Segamat':(2.51,102.82),'Gemas':(2.58,102.61),'Tampin':(2.47,102.23),'Seremban':(2.72,101.94),'KL':(3.134,101.686),'Tg Malim':(3.68,101.52),'Ipoh':(4.60,101.08),'Taiping':(4.85,100.74),'Parit Buntar':(5.13,100.49),'Bukit Mertajam':(5.363,100.46),'Sungai Petani':(5.647,100.49),'Alor Setar':(6.12,100.37),'Padang Besar':(6.66,100.32),
'Mentakab':(3.48,102.35),'Jerantut':(3.94,102.37),'Kuala Lipis':(4.18,102.05),'Gua Musang':(4.88,101.97),'Dabong':(5.38,102.02),'Kuala Krai':(5.53,102.20),'Tanah Merah':(5.81,102.15),'Pasir Mas':(6.04,102.14),'Wakaf Bharu':(6.12,102.20),'Tumpat':(6.20,102.17),
'Gombak':(3.23,101.73),'Bentong':(3.52,101.91),'Temerloh':(3.46,102.42),'Maran':(3.58,102.77),'Kuantan':(3.81,103.32),'Cherating':(4.12,103.39),'Dungun':(4.75,103.40),'K. Terengganu':(5.30,103.05),'Setiu':(5.55,102.75),'Kota Bharu (ECRL)':(6.09,102.25),
'Batu Pahat':(1.855,102.933),'Ayer Hitam':(1.915,103.18),'Kahang':(2.225,103.56),'Mersing':(2.431,103.84),
'Pontian':(1.487,103.389),'Ayer Baloi':(1.59,103.33),'Benut':(1.632,103.268),'Rengit':(1.68,103.145),'Senggarang':(1.755,103.04),'Parit Jawa':(1.955,102.64),'Muar':(2.045,102.57),'Merlimau':(2.147,102.427),'Melaka':(2.20,102.25),'Port Dickson':(2.523,101.80),
'Baling':(5.677,100.918),'Gerik':(5.428,101.128),'Jeli':(5.70,101.843),'Kulim':(5.365,100.562),'Rantau Panjang':(6.015,101.975),
'Pekan':(3.49,103.39),'Muadzam Shah':(3.06,103.08),'Kuala Rompin':(2.81,103.48),'Endau':(2.65,103.62),'Tg Sedili':(1.93,104.10),'Bandar Penawar':(1.56,104.23),'Kota Tinggi':(1.73,103.90),'PG junction':(1.54,103.84),
'Kukup':(1.325,103.443),'PTP':(1.365,103.548),'Pasir Gudang':(1.455,103.935),'Desaru':(1.55,104.26),'crossing':(1.53,104.02),
'Gelang Patah':(1.447,103.589),'Bukit Indah':(1.482,103.655),'Sutera Mall':(1.517,103.67),'Taman Scientex':(1.492,103.895),'Taman Daya':(1.551,103.763),'Johor Jaya':(1.541,103.801),'Plentong':(1.534,103.833),'Seri Alam':(1.509,103.866),'Pasir Putih':(1.475,103.918),'Senai Airport':(1.641,103.67),'Kangkar Pulai':(1.566,103.585),'Pekan Nanas':(1.512,103.51),'junction':(1.53,104.09),'Belungkor':(1.45,104.07),'Pengerang':(1.375,104.11),'Sungai Rengit':(1.35,104.23),'Taman Sri Saujana':(1.665,103.862),'Ulu Tiram':(1.605,103.822),'Taman Gaya':(1.578,103.803),'AEON Tebrau / IKEA':(1.556,103.796),'Setia Alam':(3.11,101.46),'Kapar':(3.14,101.38),'Kuala Selangor':(3.34,101.255),'Sekinchan':(3.505,101.105),'Sungai Besar':(3.675,100.99),'Teluk Intan':(4.02,101.02),'Sitiawan':(4.215,100.70),'Pantai Remis':(4.455,100.63),
'Sematan':(1.800,109.767),'Lundu':(1.667,109.850),'Stunggang':(1.648,109.860),'Bau':(1.417,110.152),'Siniawan':(1.443,110.215),'Kuching':(1.557,110.344),
'Kota Samarahan':(1.459,110.49),'Serian':(1.167,110.567),'Sri Aman':(1.237,111.462),'Betong':(1.411,111.529),'Sarikei':(2.127,111.522),'Sibu':(2.287,111.83),'Selangau':(2.52,112.33),'Bintulu':(3.17,113.04),'Batu Niah':(3.87,113.73),'Miri':(4.40,113.99),
'Lawas':(4.858,115.408),'Sindumin':(4.985,115.53),'Sipitang':(5.085,115.55),'Beaufort':(5.347,115.747),'Tenom':(5.125,115.943),'Papar':(5.734,115.932),'Kota Kinabalu':(5.965,116.072),
'Tuaran':(6.177,116.231),'Kota Belud':(6.351,116.430),'Kota Marudu':(6.49,116.74),'Kudat':(6.887,116.846),'Ranau':(5.954,116.664),'Telupid':(5.628,117.125),'Sandakan':(5.840,118.118),'Lahad Datu':(5.030,118.327),'Tawau':(4.245,117.891),
'Tamparuli':(6.130,116.270),'Kundasang':(5.985,116.575),'Kinabatangan':(5.52,117.83),'Kunak':(4.69,118.25),'Semporna':(4.48,118.61)}
def r(s): return [x.strip() for x in s.split(',')]
existing=[r('Padang Besar,Alor Setar,Sungai Petani,Bukit Mertajam,Parit Buntar,Taiping,Ipoh,Tg Malim,KL,Seremban,Tampin,Gemas,Segamat,Kluang,Kulai,Kempas Baru,JB'),
 r('Gemas,Mentakab,Jerantut,Kuala Lipis,Gua Musang,Dabong,Kuala Krai,Tanah Merah,Pasir Mas,Wakaf Bharu,Tumpat'),
 r('Kota Kinabalu,Papar,Beaufort,Tenom')]
ecrl=r('Gombak,Bentong,Temerloh,Maran,Kuantan,Cherating,Dungun,K. Terengganu,Setiu,Kota Bharu (ECRL)')
L=[('1 Cross-Johor','#e6194b',[r('Batu Pahat,Ayer Hitam,Kluang,Kahang,Mersing')]),
('2 West Coast','#1f5fd1',[r('JB,Skudai,Senai Airport,Kangkar Pulai,Pekan Nanas,Pontian,Ayer Baloi,Benut,Rengit,Senggarang,Batu Pahat,Parit Jawa,Muar,Merlimau,Melaka,Port Dickson,Seremban'),r('Tampin,Melaka')]),
('3 Northern','#f58231',[r('Sungai Petani,Baling,Gerik,Jeli,Tanah Merah'),r('Bukit Mertajam,Kulim'),r('Pasir Mas,Rantau Panjang')]),
('4 True East Coast','#2a9d3a',[r('Kuantan,Pekan,Kuala Rompin,Endau,Mersing,Tg Sedili,Bandar Penawar,Kota Tinggi,Taman Sri Saujana,Ulu Tiram,Taman Gaya,AEON Tebrau / IKEA,Johor Jaya,Taman Daya,Kempas Baru,JB'),r('Kuala Rompin,Muadzam Shah')]),
('5 Johor X','#911eb4',[r('Kukup,Pontian,Pekan Nanas,Kangkar Pulai,Skudai,Kempas Baru,Taman Daya,Johor Jaya,Plentong,Seri Alam,Taman Scientex,Pasir Putih,Pasir Gudang'),r('PTP,Gelang Patah,Bukit Indah,Sutera Mall,Skudai'),r('Plentong,crossing,junction,Desaru'),r('junction,Belungkor,Pengerang,Sungai Rengit')]),
('6 North West Coast','#008b8b',[r('KL,Setia Alam,Kapar,Kuala Selangor,Sekinchan,Sungai Besar,Teluk Intan,Sitiawan,Pantai Remis,Taiping')]),
('7 Western Sarawak','#9a6324',[r('Sematan,Lundu,Stunggang,Bau,Siniawan,Kuching')]),
('8 Kuching-Miri','#d81b9a',[r('Kuching,Kota Samarahan,Serian,Sri Aman,Betong,Sarikei,Sibu,Selangau,Bintulu,Batu Niah,Miri')]),
('9 Lawas-KK','#00a6d6',[r('Lawas,Sindumin,Sipitang,Beaufort,Papar,Kota Kinabalu')]),
('10 KK-Kudat','#d4a000',[r('Kota Kinabalu,Tuaran,Kota Belud,Kota Marudu,Kudat')]),
('11 KK-East Sabah','#6b8e23',[r('Kota Kinabalu,Tamparuli,Kundasang,Ranau,Telupid,Sandakan'),r('Telupid,Kinabatangan,Lahad Datu,Kunak,Tawau'),r('Kunak,Semporna')])]
land=json.load(open('land.json'))
def base(ax,xl,yl):
    ax.set_facecolor('#d8ebf5')
    for f in land:
        g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for p in polys: ax.add_patch(Polygon(p[0],closed=True,fc='#f4f1e8' if f['properties']['name']=='Malaysia' else '#e2e0da',ec='#9a9a90',lw=.6))
    ax.set_xlim(*xl); ax.set_ylim(*yl); ax.set_aspect(1); ax.set_xticks([]); ax.set_yticks([])
def xy(n): return [P[a][1] for a in n],[P[a][0] for a in n]
def draw(ax,w):
    seg={}
    def add(n,c,ls,width):
        for p,q in zip(n,n[1:]):
            k=tuple(sorted((p,q)))
            seg.setdefault(k,[])
            if c not in [x[0] for x in seg[k]]: seg[k].append((c,ls,width))
    for n in existing: add(n,'#333','-',w*.7)
    add(ecrl,'#333',(0,(4,2)),w*.7)
    for name,c,segs in L:
        for n in segs: add(n,c,'-',w)
    for (p,q),cols in seg.items():
        x,y=xy([p,q]); d=math.hypot(x[1]-x[0],y[1]-y[0]); nx,ny=-(y[1]-y[0])/d,(x[1]-x[0])/d
        step=w*.9
        for i,(c,ls,width) in enumerate(cols):
            o=(i-(len(cols)-1)/2)*step/72
            tr=ax.transData+ScaledTranslation(nx*o,ny*o,ax.figure.dpi_scale_trans)
            ax.plot(x,y,color=c,lw=width if len(cols)==1 else step,ls=ls,zorder=3 if c!='#333' else 2,solid_capstyle='round',transform=tr)
    for name,c,segs in L:
        for n in segs:
            pts=[a for a in n if a not in('crossing','PG junction','junction')]
            ax.scatter(*xy(pts),s=w*7,fc='white',ec=c,lw=1.2,zorder=4)
def lab(ax,n,dx,dy,fs,text=None):
    ha='left' if dx>0 else 'right' if dx<0 else 'center'
    ax.annotate(text or n+('*' if n in('Taman Daya','Seri Alam','Pasir Putih') else ''),(P[n][1],P[n][0]),xytext=(dx,dy),textcoords='offset points',fontsize=fs,ha=ha,va='center',zorder=6,path_effects=[pe.withStroke(linewidth=3,foreground='white')])
fig=plt.figure(figsize=(15,10.6),dpi=170)
a=fig.add_axes([0.01,0.02,0.46,0.91]); base(a,(99.55,104.65),(1.15,6.85)); draw(a,3)
for n,dx,dy in [('Padang Besar',7,0),('Alor Setar',-7,0),('Sungai Petani',-7,4),('Bukit Mertajam',-7,-5),('Kulim',7,-5),('Baling',0,10),('Gerik',0,-10),('Jeli',0,10),('Tanah Merah',9,0),('Rantau Panjang',-7,6),('Taiping',-7,0),('Ipoh',8,0),('Pantai Remis',-7,0),('Sitiawan',-7,0),('Teluk Intan',8,0),('Sungai Besar',-7,0),('Sekinchan',-7,0),('Kuala Selangor',-7,0),('Kapar',-7,-3),('KL',8,5),('Seremban',8,3),('Port Dickson',-7,0),('K. Terengganu',9,3),('Kuantan',8,3),('Pekan',8,0),('Muadzam Shah',-7,0),('Kuala Rompin',8,0),('Mersing',9,0),('Gemas',0,10),('Gua Musang',-7,0)]:
    lab(a,n,dx,dy,8.5)
a.add_patch(Rectangle((101.7,1.2),2.75,1.45,fill=False,ec='#222',lw=1.2,ls='--',zorder=5))
b=fig.add_axes([0.49,0.50,0.50,0.34]); base(b,(101.3,104.75),(1.15,2.75)); draw(b,3.6)
for n,dx,dy in [('Port Dickson',-8,0),('Seremban',8,-3),('Tampin',0,10),('Gemas',0,10),('Melaka',-8,-3),('Merlimau',-6,-8),('Muar',-8,-3),('Parit Jawa',-8,-4),('Batu Pahat',-8,-6),('Senggarang',-8,-5),('Rengit',-8,-5),('Benut',-8,-5),('Pontian',-8,0),('Kukup',-8,0),('PTP',7,-6),('Kempas Baru',7,13),('JB',0,-12),('Desaru',0,-12),('Bandar Penawar',9,9),('Tg Sedili',-8,0),('Kota Tinggi',0,11),('Mersing',-8,6),('Endau',-8,3),('Kahang',-8,4),('Kluang',-8,6),('Ayer Hitam',2,-12)]:
    lab(b,n,dx,dy,9.5)
b.set_title('Southern Johor, enlarged',fontsize=12,loc='left')
fig.text(0.01,0.875,'Restoring Malayan Rail: proposed lines if all were running',fontsize=19,weight='bold')
c=fig.add_axes([0.49,0.10,0.50,0.36]); base(c,(103.33,104.36),(1.20,1.77)); draw(c,4)
for n,dx,dy in [('PTP',9,-3),('Kota Tinggi',9,0),('Taman Sri Saujana',9,0),('Ulu Tiram',9,0),('Taman Gaya',11,2),('AEON Tebrau / IKEA',14,-2),('Belungkor',9,0),('Pengerang',-9,-2),('Sungai Rengit',0,-12),('Desaru',0,-13),('Bandar Penawar',0,12),('Ayer Baloi',9,-6),('Senai Airport',9,4),('Kangkar Pulai',-10,12),('Pekan Nanas',-2,11),('Pontian',-1,-13),('Kukup',9,0),('Gelang Patah',-9,3),('Bukit Indah',-9,3),('Sutera Mall',-9,2),('Skudai',-6,10),('Kempas Baru',0,26),('JB',9,-5),('Taman Daya',-22,13),('Johor Jaya',-12,-14),('Plentong',0,-13),('Seri Alam',10,3),('Taman Scientex',10,1),('Pasir Putih',10,0),('Pasir Gudang',0,-12)]:
    lab(c,n,dx,dy,10.5)
c.set_title('Around Johor Bahru, with shared sections side by side',fontsize=12,loc='left')
b.add_patch(Rectangle((103.33,1.20),1.03,0.57,fill=False,ec='#222',lw=1,ls='--',zorder=5))
d=fig.add_axes([1.01,0.52,0.46,0.36]); base(d,(109.55,110.50),(1.20,1.90)); draw(d,4)
for n,dx,dy in [('Sematan',9,0),('Lundu',9,5),('Stunggang',9,-7),('Bau',-4,-13),('Siniawan',9,-5),('Kuching',0,13)]:
    lab(d,n,dx,dy,11,'Stunggang?' if n=='Stunggang' else None)
d.set_title('Western Sarawak',fontsize=12,loc='left')
e=fig.add_axes([1.01,0.02,0.46,0.45]); base(e,(109.4,115.0),(0.8,4.75)); draw(e,3.6)
for n,dx,dy in [('Sematan',0,10),('Kuching',0,11),('Kota Samarahan',9,2),('Serian',0,-12),('Sri Aman',0,-12),('Betong',9,0),('Sarikei',-9,-2),('Sibu',9,-4),('Selangau',9,-4),('Bintulu',9,-4),('Batu Niah',9,-3),('Miri',-9,3)]:
    lab(e,n,dx,dy,10.5)
e.set_title('Sarawak',fontsize=12,loc='left')
f=fig.add_axes([1.50,0.24,0.46,0.62]); base(f,(115.0,118.75),(3.95,7.2)); draw(f,3.6)
for n,dx,dy in [('Lawas',-9,0),('Sindumin',-9,0),('Sipitang',-9,3),('Beaufort',-9,3),('Tenom',9,-3),('Papar',-9,3),('Kota Kinabalu',-9,5),('Tuaran',-9,4),('Kota Belud',-9,4),('Kota Marudu',9,-6),('Kudat',9,0),('Ranau',8,6),('Tamparuli',9,5),('Kundasang',0,-13),('Kinabatangan',0,-13),('Kunak',-9,-3),('Semporna',0,-13),('Telupid',0,12),('Sandakan',0,11),('Lahad Datu',9,3),('Tawau',9,-5)]:
    lab(f,n,dx,dy,10.5)
f.set_title('Sabah',fontsize=12,loc='left')
h=[Line2D([],[],color=c,lw=5,label=n) for n,c,_ in L]+[Line2D([],[],color='#333',lw=2,label='Existing lines (KTM, Sabah Railway)'),Line2D([],[],color='#333',lw=2,ls='--',label='ECRL (opened and later sections)')]
fig.legend(handles=h,loc='lower left',bbox_to_anchor=(1.50,0.02),ncol=2,fontsize=9.5,frameon=False)
fig.text(0.49,-0.015,'Imaginary routes. Positions are approximate and alignments are schematic (straight between places), not surveyed.\nShared sections show each line in its own colour, side by side. Coastline: Natural Earth.\n* Halts KTMB plans for 2028; all other new stops are imaginary.',fontsize=9.5,color='#444')
fig.savefig('malayan-rail-proposed-lines.png',bbox_inches='tight',pad_inches=0.15)
