import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {CITIES,SEED,STATUS_LABEL,type CityKey,type Product,type StockStatus} from './data';

const rp=(n:number)=>'Rp'+Math.round(n||0).toLocaleString('id-ID');
const load=<T,>(k:string,d:T):T=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}};
const save=(k:string,v:any):boolean=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const HUES=['#eef3d8','#e9f0e2','#f5efdc','#e6efe9','#f1ead9','#eaf0f2'];
const hue=(s:string)=>HUES[[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%HUES.length];
const reduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Hero shader gaya "Defy + Static": pita pelangi mengalir di hitam + grain, WebGL ringan.
   Render setengah resolusi, berhenti saat hero tak terlihat / tab sembunyi. */
function ShaderHero(){
  const ref=useRef<HTMLCanvasElement|null>(null);
  useEffect(()=>{
    const cv=ref.current;if(!cv)return;
    const gl=cv.getContext('webgl',{antialias:false,alpha:false});
    if(!gl)return; // fallback: background hitam CSS
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision highp float;uniform vec2 r;uniform float t;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    vec3 pal(float x){ // gradasi menyambung: olive gelap -> lime -> lime muda -> putih -> olive
      x=fract(x);
      vec3 c1=vec3(.10,.14,.01),c2=vec3(.55,.67,.16),c3=vec3(.72,.85,.31),c4=vec3(1.,1.,.97);
      vec3 col=mix(c1,c2,smoothstep(0.,.38,x));
      col=mix(col,c3,smoothstep(.38,.62,x));
      col=mix(col,c4,smoothstep(.62,.82,x));
      col=mix(col,c1,smoothstep(.82,1.,x));
      return col;}
    void main(){
      vec2 uv=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);
      float tm=t*.14;
      vec2 q=uv;
      q.x+=.22*sin(q.y*1.5+tm*2.0);
      float d=q.y+.52*sin(q.x*1.02+tm*1.35)+.17*sin(q.x*2.35-tm*.9); // pita S mengalir
      float band=exp(-d*d*5.2);
      float core=exp(-d*d*24.);
      vec3 col=vec3(.035,.05,.008)+pal(.52+d*.62-tm*.10)*band*1.02;
      col+=vec3(1.,.97,.92)*core*.7;             // inti putih terang
      float d2=q.y+1.18+.34*sin(q.x*1.5-tm*1.8); // pita kedua tipis di bawah
      col+=pal(.58+d2*.62-tm*.12)*exp(-d2*d2*9.)*.5;
      col*= .92+.08*sin(uv.x*3.+tm*3.);          // napas cahaya
      float vig=smoothstep(1.9,.35,length(uv*vec2(.72,1.)));
      col*=mix(.45,1.,vig);
      col+=(hash(gl_FragCoord.xy+fract(t)*371.)-.5)*.055; // grain static
      gl_FragColor=vec4(col,1.);
    }`;
    const sh=(ty:number,src:string)=>{const o=gl.createShader(ty)!;gl.shaderSource(o,src);gl.compileShader(o);return o};
    const pr=gl.createProgram()!;
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));
    gl.linkProgram(pr);gl.useProgram(pr);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const uR=gl.getUniformLocation(pr,'r'),uT=gl.getUniformLocation(pr,'t');
    const size=()=>{const w=cv.clientWidth||1,h=cv.clientHeight||1,s=.55;
      cv.width=Math.max(2,Math.round(w*s));cv.height=Math.max(2,Math.round(h*s));
      gl.viewport(0,0,cv.width,cv.height)};
    size();addEventListener('resize',size);
    let raf=0,visible=true;const t0=performance.now();
    const draw=(now:number)=>{gl.uniform2f(uR,cv.width,cv.height);
      gl.uniform1f(uT,reduced()?14:(now-t0)/1000);gl.drawArrays(gl.TRIANGLES,0,3)};
    const loop=(now:number)=>{if(!visible||document.hidden){raf=0;return}draw(now);raf=requestAnimationFrame(loop)};
    const kick=()=>{if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(loop)};
    if(reduced())draw(0);else kick();
    const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&!reduced())kick()});
    io.observe(cv);
    const onVis=()=>{if(!document.hidden&&!reduced())kick()};
    document.addEventListener('visibilitychange',onVis);
    return()=>{cancelAnimationFrame(raf);io.disconnect();removeEventListener('resize',size);
      document.removeEventListener('visibilitychange',onVis)};
  },[]);
  return <canvas ref={ref} className="hero-shader" aria-hidden/>;
}

type Settings={brand:string;waSemarang:string;waSolo:string};
const DEF_SETTINGS:Settings={brand:'Codekita',waSemarang:'6281234567890',waSolo:'6281234567891'};
/* Migrasi settings lama (satu nomor wa) -> nomor per kota */
function normalizeSettings(raw:any):Settings{
  if(!raw||typeof raw!=='object')return DEF_SETTINGS;
  return{brand:raw.brand||DEF_SETTINGS.brand,
    waSemarang:String(raw.waSemarang||raw.wa||DEF_SETTINGS.waSemarang).replace(/[^0-9]/g,''),
    waSolo:String(raw.waSolo||DEF_SETTINGS.waSolo).replace(/[^0-9]/g,'')};
}
const waNumber=(settings:Settings,city:CityKey)=>city==='semarang'?settings.waSemarang:settings.waSolo;
const STATUS_ICON:Record<StockStatus,string>={tersedia:'●','sold-out':'✕','coming-soon':'◐'};

/* Migrasi data lama (available:boolean) -> status, dan isi deskripsi yang belum ada */
function normalize(old:any[]):Product[]{
  if(!old.length)return SEED;
  return old.map(p=>{
    const seed=SEED.find(s=>s.id===p.id);
    const city=(c:CityKey)=>({
      status:(p[c]?.status||(p[c]?.available?'tersedia':seed?.[c].status||'sold-out')) as StockStatus,
      price:Number(p[c]?.price??seed?.[c].price??0),
    });
    return {...seed,...p,desc:p.desc||seed?.desc||'',
      image:typeof p.image==='string'&&p.image.startsWith('data:image/')?p.image:undefined,
      semarang:city('semarang'),solo:city('solo')};
  });
}

/* Reveal DUA ARAH: masuk viewport -> muncul smooth, keluar -> hilang smooth.
   Arah datang mengikuti posisi: dari bawah saat scroll turun, dari atas saat scroll naik. */
function useReveal(dep:any,once=false){
  useEffect(()=>{
    const els=[...document.querySelectorAll('.rv')];
    if(reduced()){els.forEach(e=>e.classList.add('in'));return}
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      const el=e.target as HTMLElement;
      if(e.isIntersecting){
        el.classList.remove('rv-above');el.classList.add('in');
        if(once)io.unobserve(el); // Admin: sekali muncul, menetap — scroll atas/bawah tidak hilang
      }
      else if(!once){
        el.classList.remove('in');
        el.classList.toggle('rv-above',e.boundingClientRect.bottom<innerHeight/2);
      }
    }),once?{threshold:0,rootMargin:'0px 0px -2% 0px'}:{threshold:.08,rootMargin:'-4% 0px -6% 0px'});
    els.forEach(e=>io.observe(e));
    return()=>io.disconnect();
  },[dep]);
}

/* Indikator pill yang GESER mengikuti tombol aktif (toggle kota, chips, tabs) */
function useSliding(active:number,dep:any){
  const box=useRef<HTMLDivElement|null>(null);
  const items=useRef<(HTMLButtonElement|null)[]>([]);
  const [ind,setInd]=useState<any>({opacity:0});
  const measure=()=>{
    const el=items.current[active];if(!el)return;
    setInd({opacity:1,width:el.offsetWidth,height:el.offsetHeight,
      transform:`translate(${el.offsetLeft}px,${el.offsetTop}px)`});
  };
  useLayoutEffect(measure,[active,dep]);
  useEffect(()=>{
    addEventListener('resize',measure);
    const t=setTimeout(measure,380); // setelah font/layout settle
    return()=>{removeEventListener('resize',measure);clearTimeout(t)};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[active,dep]);
  return{box,items,ind};
}

/* Progress bar scroll + parallax hero halus */
function useScrollFx(){
  useEffect(()=>{
    let raf=0;
    const on=()=>{
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>{
        const max=document.documentElement.scrollHeight-innerHeight;
        const p=max>0?Math.min(1,scrollY/max):0;
        document.documentElement.style.setProperty('--progress',String(p));
        if(!reduced())document.documentElement.style.setProperty('--scroll',String(Math.min(scrollY,900)));
      });
    };
    on();addEventListener('scroll',on,{passive:true});addEventListener('resize',on);
    return()=>{removeEventListener('scroll',on);removeEventListener('resize',on);cancelAnimationFrame(raf)};
  },[]);
}

/* Dropdown CUSTOM selaras pill katalog — bukan <select> native yang kaku/biru.
   Menu melayang (fixed + portal) supaya tidak kepotong toolbar/tabel/modal,
   animasi pop + opsi stagger, chevron muter, keyboard ↑↓ Enter Esc. */
type PillOption={value:string;label:string;icon?:string;tone?:string};
function PillSelect({value,options,onChange,icon,ariaLabel,variant='',tone=''}:{
  value:string;options:PillOption[];onChange:(v:string)=>void;icon?:string;
  ariaLabel:string;variant?:string;tone?:string}){
  const [open,setOpen]=useState(false);
  const [closing,setClosing]=useState(false);
  const [hi,setHi]=useState(()=>Math.max(0,options.findIndex(o=>o.value===value)));
  const [pos,setPos]=useState({left:0,top:0,width:200,up:false});
  const btn=useRef<HTMLButtonElement|null>(null);
  const menu=useRef<HTMLDivElement|null>(null);
  const sel=options.find(o=>o.value===value)||options[0];
  const place=()=>{
    const r=btn.current?.getBoundingClientRect();if(!r)return;
    const w=Math.max(r.width,196);
    const estH=options.length*46+16;
    const up=r.bottom+estH+14>innerHeight&&r.top>estH+14;
    setPos({left:Math.max(10,Math.min(r.left,innerWidth-w-10)),
      top:up?r.top-estH-8:r.bottom+8,width:w,up});
  };
  const show=()=>{setHi(Math.max(0,options.findIndex(o=>o.value===value)));place();setClosing(false);setOpen(true)};
  /* Menu ke atas: rapatkan ke tombol pakai tinggi menu asli, bukan estimasi */
  useLayoutEffect(()=>{
    if(!open||!pos.up||!menu.current||!btn.current)return;
    const top=btn.current.getBoundingClientRect().top-menu.current.offsetHeight-8;
    if(Math.abs(top-pos.top)>1)setPos(p=>({...p,top}));
  },[open,pos.up,pos.top]);
  const hide=()=>{if(!open)return;setClosing(true);window.setTimeout(()=>{setOpen(false);setClosing(false)},reduced()?0:150)};
  const pick=(v:string)=>{onChange(v);hide();btn.current?.focus()};
  useEffect(()=>{
    if(!open)return;
    const out=(e:PointerEvent)=>{
      if(btn.current?.contains(e.target as Node)||menu.current?.contains(e.target as Node))return;
      hide();
    };
    const close=()=>hide();
    const openedAt=Date.now();
    const onScroll=()=>{if(Date.now()-openedAt>350)hide()}; // abaikan sisa smooth-scroll saat baru dibuka
    document.addEventListener('pointerdown',out);
    addEventListener('resize',close);
    addEventListener('scroll',onScroll,true);
    return()=>{document.removeEventListener('pointerdown',out);
      removeEventListener('resize',close);removeEventListener('scroll',onScroll,true)};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[open]);
  const onKey=(e:React.KeyboardEvent)=>{
    if(!open){
      if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();show()}
      return;
    }
    if(e.key==='Escape'){e.preventDefault();hide()}
    else if(e.key==='ArrowDown'){e.preventDefault();setHi(h=>(h+1)%options.length)}
    else if(e.key==='ArrowUp'){e.preventDefault();setHi(h=>(h-1+options.length)%options.length)}
    else if(e.key==='Home'){e.preventDefault();setHi(0)}
    else if(e.key==='End'){e.preventDefault();setHi(options.length-1)}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(options[hi].value)}
    else if(e.key==='Tab'){hide()}
  };
  return <>
    <button type="button" ref={btn} aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open}
      className={'pill-select '+variant+(tone?' '+tone:'')+(open?' open':'')}
      onClick={()=>open?hide():show()} onKeyDown={onKey}>
      {(icon||sel.icon)&&<span className={'ps-icon'+(sel.tone?' tone-'+sel.tone:'')} aria-hidden>{sel.icon||icon}</span>}
      <span className="ps-label">{sel.label}</span>
      <svg className="ps-chev" viewBox="0 0 24 24" aria-hidden><path d="M6 9l6 6 6-6"/></svg>
    </button>
    {open&&createPortal(
      <div ref={menu} role="listbox" aria-label={ariaLabel}
        className={'pill-menu'+(pos.up?' up':'')+(closing?' closing':'')}
        style={{left:pos.left,top:pos.top,width:pos.width}}>
        {options.map((o,i)=><button type="button" key={o.value} role="option"
          aria-selected={o.value===value}
          className={'pill-option'+(o.value===value?' sel':'')+(i===hi?' hi':'')}
          style={{animationDelay:(i*45)+'ms'}}
          onMouseEnter={()=>setHi(i)} onClick={()=>pick(o.value)}>
          {o.icon&&<span className={'ps-icon'+(o.tone?' tone-'+o.tone:'')} aria-hidden>{o.icon}</span>}
          <span>{o.label}</span>
          {o.value===value&&<b className="ps-check" aria-hidden>✓</b>}
        </button>)}
      </div>,document.body)}
  </>;
}
const STATUS_OPTIONS:PillOption[]=[
  {value:'tersedia',label:'Tersedia',icon:'●',tone:'tersedia'},
  {value:'sold-out',label:'Sold Out',icon:'✕',tone:'sold-out'},
  {value:'coming-soon',label:'Coming Soon',icon:'◐',tone:'coming-soon'},
];

export default function App(){
  const [route,setRoute]=useState(()=>location.hash.replace(/^#\/?/,'')||'home');
  const [products,setProducts]=useState<Product[]>(()=>normalize(load<any[]>('lp-codekita-products-v1',[])));
  const [settings,setSettings]=useState<Settings>(()=>normalizeSettings(load<any>('lp-codekita-settings-v1',null)));
  const [toast,setToast]=useState('');
  useScrollFx();
  useEffect(()=>{const f=()=>{setRoute(location.hash.replace(/^#\/?/,'')||'home');window.scrollTo({top:0})};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
  const say=(m:string)=>{setToast(m);window.setTimeout(()=>setToast(''),3200)};
  useEffect(()=>{
    if(!save('lp-codekita-products-v1',products))
      say('Penyimpanan lokal browser penuh — gambar terakhir mungkin tidak tersimpan. Hapus gambar produk lain atau pakai gambar lebih kecil.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[products]);
  useEffect(()=>{save('lp-codekita-settings-v1',settings)},[settings]);
  return <>
    <div className="scroll-progress" aria-hidden/>
    {route==='admin'
      ? <Admin products={products} setProducts={setProducts} settings={settings} setSettings={setSettings} say={say}/>
      : <Landing products={products} settings={settings}/>}
    {toast&&<div className="toast" role="status">{toast}</div>}
  </>;
}

/* Konteks bubble WA: produk (kalau dari kartu) + kota yang sedang dipilih pelanggan */
type WaPick={product?:Product;city:CityKey;mode:'order'|'notify'|'chat'};
function waMessage(settings:Settings,pick:WaPick,adminCity:CityKey){
  const c=CITIES.find(x=>x.key===adminCity)!;
  const p=pick.product;
  if(!p)return `Halo Admin ${c.label} ${settings.brand}, saya mau tanya katalog percetakan untuk lokasi ${c.label}. Mohon infonya ya. Terima kasih.`;
  const st=p[adminCity];
  if(st.status==='coming-soon')
    return `Halo Admin ${c.label} ${settings.brand}, saya tertarik dengan *${p.name}* di ${c.label} yang statusnya Coming Soon. Harga katalog ${rp(st.price)}/${p.unit}. Tolong kabari saya kalau sudah tersedia ya. Terima kasih.`;
  return `Halo Admin ${c.label} ${settings.brand}, saya mau order *${p.name}* untuk lokasi ${c.label}. Harga katalog ${rp(st.price)}/${p.unit}, status ${STATUS_LABEL[st.status]}. Mohon info ketersediaan dan cara ordernya. Terima kasih.`;
}
function waAdminLink(settings:Settings,pick:WaPick,adminCity:CityKey){
  return `https://wa.me/${waNumber(settings,adminCity).replace(/[^0-9]/g,'')}?text=${encodeURIComponent(waMessage(settings,pick,adminCity))}`;
}

/* Sample gambar SVG per kategori produk */
function ArtShape({p}:{p:Product}){
  const o='#2B3300',l='#8DAA2A';
  if(p.cat==='Print Sticker')return <>
    <circle cx="52" cy="46" r="30" fill="#fff" stroke={o} strokeOpacity=".25"/>
    <circle cx="52" cy="46" r="21" fill="none" stroke={l} strokeWidth="5" strokeDasharray="4 5"/>
    <path d="M74 68 q14 2 12 14 q-12 2-14-12" fill={l} fillOpacity=".55"/>
    <rect x="38" y="40" width="28" height="6" rx="3" fill={l}/><rect x="43" y="51" width="18" height="5" rx="2.5" fill={o} fillOpacity=".3"/></>;
  if(p.cat==='Spanduk & Banner')return <>
    <line x1="18" y1="12" x2="18" y2="82" stroke={o} strokeOpacity=".4" strokeWidth="3"/>
    <line x1="102" y1="12" x2="102" y2="82" stroke={o} strokeOpacity=".4" strokeWidth="3"/>
    <rect x="18" y="18" width="84" height="38" rx="4" fill="#fff" stroke={o} strokeOpacity=".25"/>
    <rect x="28" y="28" width="46" height="8" rx="4" fill={l}/><rect x="28" y="41" width="32" height="6" rx="3" fill={o} fillOpacity=".3"/>
    <circle cx="88" cy="37" r="9" fill={l} fillOpacity=".5"/></>;
  if(p.cat==='Kalender')return <>
    <rect x="30" y="20" width="60" height="56" rx="6" fill="#fff" stroke={o} strokeOpacity=".25"/>
    <rect x="30" y="20" width="60" height="14" rx="6" fill={l}/>
    {[0,1,2].map(r=>[0,1,2,3].map(c=><rect key={r+'-'+c} x={38+c*13} y={42+r*11} width="8" height="7" rx="2" fill={o} fillOpacity={r===1&&c===2?.85:.22}/>))}
    <line x1="44" y1="14" x2="44" y2="26" stroke={o} strokeWidth="3"/><line x1="76" y1="14" x2="76" y2="26" stroke={o} strokeWidth="3"/></>;
  if(p.cat==='Merchandise')return /mug|tumbler/i.test(p.name)?<>
    <path d="M38 26 h40 l-4 48 a6 6 0 0 1-6 5 h-20 a6 6 0 0 1-6-5 z" fill="#fff" stroke={o} strokeOpacity=".3"/>
    <path d="M78 36 q18 4 12 18 q-4 10-16 8" fill="none" stroke={o} strokeOpacity=".35" strokeWidth="5"/>
    <circle cx="58" cy="50" r="11" fill={l} fillOpacity=".65"/><rect x="36" y="26" width="44" height="7" rx="3" fill={l}/></>:<>
    <circle cx="60" cy="46" r="29" fill="#fff" stroke={o} strokeOpacity=".25"/>
    <circle cx="60" cy="46" r="20" fill="none" stroke={l} strokeWidth="4"/>
    <path d="M60 34 l4 8 9 1-6.5 6 1.5 9-8-4.5-8 4.5 1.5-9-6.5-6 9-1z" fill={l}/></>;
  if(p.cat==='Packaging')return <>
    <path d="M60 18 L96 34 V68 L60 84 L24 68 V34 Z" fill="#fff" stroke={o} strokeOpacity=".3"/>
    <path d="M24 34 L60 50 L96 34 M60 50 V84" fill="none" stroke={o} strokeOpacity=".3"/>
    <path d="M42 26 L78 42" stroke={l} strokeWidth="6"/>
    <rect x="48" y="60" width="24" height="10" rx="2" fill={l} fillOpacity=".6"/></>;
  if(p.cat==='Photography')return <>
    <rect x="24" y="20" width="72" height="54" rx="5" fill="#fff" stroke={o} strokeOpacity=".3"/>
    <circle cx="76" cy="34" r="7" fill={l}/>
    <path d="M28 70 L50 44 L64 58 L76 48 L92 70 Z" fill={l} fillOpacity=".55"/></>;
  if(p.cat==='Offset Printing')return <>
    <circle cx="42" cy="40" r="17" fill="#fff" stroke={o} strokeOpacity=".3"/><circle cx="42" cy="40" r="6" fill={l}/>
    <circle cx="80" cy="40" r="17" fill="#fff" stroke={o} strokeOpacity=".3"/><circle cx="80" cy="40" r="6" fill={l}/>
    <path d="M20 68 h80" stroke={o} strokeOpacity=".35" strokeWidth="4"/>
    <rect x="34" y="72" width="52" height="7" rx="3" fill={l} fillOpacity=".6"/></>;
  if(p.cat==='Perlengkapan Bisnis')return <>
    <rect x="34" y="14" width="52" height="64" rx="8" fill="#fff" stroke={o} strokeOpacity=".3"/>
    <rect x="34" y="14" width="52" height="12" rx="6" fill={l}/>
    <circle cx="60" cy="42" r="10" fill={l} fillOpacity=".55"/>
    <rect x="45" y="58" width="30" height="5" rx="2.5" fill={o} fillOpacity=".35"/>
    <rect x="50" y="67" width="20" height="5" rx="2.5" fill={o} fillOpacity=".2"/></>;
  return <>
    <circle cx="92" cy="18" r="26" fill="none" stroke={l} strokeOpacity=".35"/>
    <rect x="26" y="18" width="52" height="56" rx="6" fill="#fff" stroke={o} strokeOpacity=".25"/>
    <path d="M62 18 l16 16 h-16 z" fill={l} fillOpacity=".5"/>
    <rect x="34" y="42" width="36" height="6" rx="3" fill={l}/>
    <rect x="34" y="53" width="26" height="5" rx="2.5" fill={o} fillOpacity=".35"/>
    <rect x="34" y="62" width="30" height="5" rx="2.5" fill={o} fillOpacity=".2"/></>;
}
/* Gambar upload admin (data URL lokal) menggantikan SVG sample di katalog,
   mini-card fitur, bubble WA, dan thumbnail admin. Tanpa gambar -> SVG per kategori. */
function Art({p,status}:{p:Product;status?:StockStatus}){
  return <div className={'art'+(p.image?' has-image':'')+(status?' st-'+status:'')}
    style={p.image?undefined:{background:hue(p.cat+p.name)}} aria-hidden>
    {p.image
      ? <img className="art-img" src={p.image} alt="" loading="lazy"/>
      : <svg viewBox="0 0 120 90"><ArtShape p={p}/></svg>}
    <span>{p.sub}</span>
    {status&&status!=='tersedia'&&<b className={'ribbon '+status}>{STATUS_LABEL[status]}</b>}
  </div>;
}

/* Upload gambar produk: dikecilkan + dikompres di browser (maks 1000px, WebP/JPEG)
   supaya muat di localStorage demo. Untuk produksi multi-admin, file ini nantinya
   diunggah ke storage backend (mis. Supabase Storage), bukan localStorage. */
async function fileToProductImage(file:File):Promise<string>{
  if(!file.type.startsWith('image/'))throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  if(file.size>10*1024*1024)throw new Error('Gambar terlalu besar, maksimal 10 MB.');
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise<HTMLImageElement>((res,rej)=>{
      const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Gambar tidak bisa dibaca. Coba file lain.'));i.src=url;
    });
    const scale=Math.min(1,1000/Math.max(img.naturalWidth,img.naturalHeight));
    const w=Math.max(1,Math.round(img.naturalWidth*scale));
    const h=Math.max(1,Math.round(img.naturalHeight*scale));
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Browser tidak mendukung proses gambar.');
    ctx.drawImage(img,0,0,w,h);
    let out=canvas.toDataURL('image/webp',.82);
    if(!out.startsWith('data:image/webp')){
      ctx.globalCompositeOperation='destination-over';
      ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);
      out=canvas.toDataURL('image/jpeg',.82);
    }
    if(out.length>900_000)out=canvas.toDataURL(out.startsWith('data:image/webp')?'image/webp':'image/jpeg',.62);
    if(out.length>1_600_000)throw new Error('Gambar masih terlalu besar setelah dikompres. Pakai gambar yang lebih kecil.');
    return out;
  }finally{URL.revokeObjectURL(url)}
}


/* Bubble chat WA: konfirmasi produk dulu, lalu pelanggan pilih Admin Semarang / Solo.
   Animasi buka/tutup smooth (scale+fade+slide dari tombol), pilihan stagger satu-satu. */
function WaBubble({settings,pick,closing,onClose}:
  {settings:Settings;pick:WaPick;closing:boolean;onClose:()=>void}){
  const prod=pick.product;
  const head=prod
    ? (pick.mode==='notify'?'Mau dikabari saat produk ini ready?':'Konfirmasi produk dulu ya kak')
    : 'Halo kak, mau tanya / order?';
  const body=prod
    ? 'Pilih admin sesuai lokasimu — pesan WhatsApp-nya sudah terisi nama produk, kota, dan harga katalog.'
    : 'Pilih admin sesuai lokasimu, biar langsung dibalas cabang terdekat.';
  return <>
    <div className={'wa-backdrop'+(closing?' closing':'')} onClick={onClose} aria-hidden/>
    <div className={'wa-bubble'+(closing?' closing':'')} role="dialog" aria-modal="false"
      aria-label="Pilih admin WhatsApp Semarang atau Solo">
      <div className="wa-bubble-head wa-item" style={{animationDelay:'0ms'}}>
        <span className="wa-avatar" aria-hidden>WA</span>
        <div><b>{settings.brand}</b><small><i className="wa-dot"/>Admin Semarang & Solo siap bantu</small></div>
        <button type="button" className="wa-close" aria-label="Tutup" onClick={onClose}>✕</button>
      </div>
      <div className="wa-bubble-body">
        <div className="wa-msg wa-item" style={{animationDelay:'90ms'}}>
          <b>{head}</b><span>{body}</span>
        </div>
        {prod&&<div className="wa-product wa-item" style={{animationDelay:'190ms'}}>
          <Art p={prod} status={prod[pick.city].status}/>
          <div><small>{prod.cat} · {pick.city==='semarang'?'Semarang':'Solo'}</small>
            <b>{prod.name}</b>
            <span>{rp(prod[pick.city].price)}/{prod.unit} · {STATUS_LABEL[prod[pick.city].status]}</span></div>
        </div>}
        <div className="wa-admins">
          {CITIES.map((c,i)=>{
            const st=prod?.[c.key];
            const soldOut=st?.status==='sold-out';
            const soon=st?.status==='coming-soon';
            const rec=pick.city===c.key;
            const inner=<>
              <span className="wa-admin-ava" aria-hidden>{c.key==='semarang'?'SMG':'SLO'}</span>
              <span className="wa-admin-text">
                <b>Admin {c.label}{rec&&<em className="wa-rec">Pilihan kotamu</em>}</b>
                <small>{c.branch}</small>
                {prod&&st&&<small className={'wa-admin-status '+st.status}>
                  {STATUS_ICON[st.status]} {STATUS_LABEL[st.status]} · {rp(st.price)}/{prod.unit}</small>}
              </span>
              <span className="wa-admin-go" aria-hidden>{soldOut?'✕':'→'}</span>
            </>;
            const cls='wa-admin wa-item'+(rec?' rec':'')+(soldOut?' disabled':'');
            const delay={animationDelay:((prod?300:210)+i*130)+'ms'};
            return soldOut
              ? <div key={c.key} className={cls} style={delay} aria-disabled="true"
                  title={`Sold Out di ${c.label}`}>{inner}</div>
              : <a key={c.key} className={cls} style={delay}
                  href={waAdminLink(settings,pick,c.key)} target="_blank" rel="noreferrer"
                  aria-label={`Chat Admin ${c.label}${prod?` tentang ${prod.name}`:''}${soon?', kabari saat ready':''}`}
                  onClick={onClose}>{inner}</a>;
          })}
        </div>
        <small className="wa-note wa-item" style={{animationDelay:(prod?'580':'470')+'ms'}}>
          Nomor contoh demo — admin bisa mengganti nomor Semarang & Solo di halaman Admin.
        </small>
      </div>
    </div>
  </>;
}

function Landing({products,settings}:{products:Product[];settings:Settings}){
  const [city,setCity]=useState<CityKey>('semarang');
  const [q,setQ]=useState('');const [cat,setCat]=useState('Semua');
  const [onlyAvail,setOnlyAvail]=useState(false);const [sort,setSort]=useState('nama');
  const [statusFilter,setStatusFilter]=useState<'semua'|StockStatus>('semua');
  const [tab,setTab]=useState(0);const [menu,setMenu]=useState(false);
  const [waPick,setWaPick]=useState<WaPick|null>(null);
  const [waClosing,setWaClosing]=useState(false);
  const waTimer=useRef(0);
  const openWa=(pick:WaPick)=>{window.clearTimeout(waTimer.current);setWaClosing(false);setWaPick(pick)};
  const closeWa=()=>{if(!waPick||waClosing)return;setWaClosing(true);
    waTimer.current=window.setTimeout(()=>{setWaPick(null);setWaClosing(false)},reduced()?0:340)};
  useEffect(()=>{if(!waPick)return;
    const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')closeWa()};
    addEventListener('keydown',onKey);return()=>removeEventListener('keydown',onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[waPick,waClosing]);
  const cats=useMemo(()=>['Semua',...new Set(products.map(p=>p.cat))],[products]);
  const list=useMemo(()=>{
    let l=products.filter(p=>(cat==='Semua'||p.cat===cat)
      &&(!onlyAvail||p[city].status==='tersedia')
      &&(statusFilter==='semua'||p[city].status===statusFilter)
      &&(!q||(p.name+' '+p.cat+' '+p.sub+' '+p.desc).toLowerCase().includes(q.toLowerCase())));
    l=[...l].sort((a,b)=>sort==='murah'?a[city].price-b[city].price:sort==='mahal'?b[city].price-a[city].price:a.name.localeCompare(b.name));
    return l;
  },[products,cat,q,onlyAvail,sort,city,statusFilter]);
  const countStatus=(c:CityKey,s:StockStatus)=>products.filter(p=>p[c].status===s).length;
  useReveal(list.map(p=>p.id).join(',')+'|'+city+'|'+tab);
  const go=(id:string)=>{setMenu(false);document.getElementById(id)?.scrollIntoView({behavior:reduced()?'auto':'smooth'})};
  const cityIdx=CITIES.findIndex(c=>c.key===city);
  const citySlide=useSliding(cityIdx,cats.length);
  const chipSlide=useSliding(Math.max(0,cats.indexOf(cat)),cats.join(','));
  const tabs=[
    {t:'Katalog Lengkap',h:'Semua produk, satu halaman',d:'59 produk percetakan dari print A3+ sampai packaging, lengkap dengan deskripsi, harga, dan status per kota.',items:products.slice(0,4)},
    {t:'Cek Ketersediaan',h:'Tersedia, Sold Out, atau Coming Soon?',d:'Pilih Semarang atau Solo — status tiap produk langsung berubah mengikuti data admin cabang.',items:products.slice(14,18)},
    {t:'Order via WhatsApp',h:'Klik, chat, beres',d:'Klik order, pilih Admin Semarang atau Solo di bubble chat — pesan produk, kota, dan harga sudah terisi.',items:products.slice(32,36)},
  ];
  const tabSlide=useSliding(tab,tabs.length);
  const cityLabel=city==='semarang'?'Semarang':'Solo';
  return <div className="page">
    <header className="hero">
      <ShaderHero/>
      <div className="hero-veil" aria-hidden/>
      <div className="wrap">
        <nav className="nav anim-drop">
          <a className="logo" href="#/home"><img src="logo.svg" alt=""/><b>{settings.brand}</b></a>
          <div className={'nav-links'+(menu?' open':'')}>
            <button onClick={()=>go('katalog')}>Katalog</button>
            <button onClick={()=>go('fitur')}>Fitur</button>
            <button onClick={()=>go('cara')}>Cara Order</button>
            <button onClick={()=>go('kontak')}>Kontak</button>
          </div>
          <div className="nav-cta">
            <a className="pill ghost" href="#/admin">Admin</a>
            <button className="pill dark" onClick={()=>go('katalog')}>Lihat Katalog</button>
            <button className="burger" aria-label="Menu" onClick={()=>setMenu(!menu)}>☰</button>
          </div>
        </nav>
        <div className="hero-copy">
          <span className="eyebrow light hero-in" style={{animationDelay:'.05s'}}>KATALOG PERCETAKAN · SEMARANG & SOLO</span>
          <h1><span className="line-mask"><span style={{animationDelay:'.15s'}}>Cetak lebih mudah.</span></span>
          <span className="line-mask"><span style={{animationDelay:'.28s'}}>Order lebih cepat.</span></span></h1>
          <p className="hero-in" style={{animationDelay:'.45s'}}>Lihat semua produk, cek status ketersediaan dan harga di kotamu, lalu order langsung lewat WhatsApp. Tanpa ribet, tanpa nunggu dibalas katalog.</p>
          <div className="hero-btns hero-in" style={{animationDelay:'.58s'}}>
            <button className="pill white" onClick={()=>go('katalog')}>→ Jelajahi Katalog</button>
            <button className="pill outline-light" onClick={()=>openWa({city,mode:'chat'})}>Chat WhatsApp</button>
          </div>
          <small className="demo-note hero-in" style={{animationDelay:'.7s'}}>DEMO · DATA DUMMY — harga & status contoh, dikelola dari halaman Admin.</small>
        </div>
        <div className="glass-row">
          {CITIES.map((c,i)=><div className="glass rv rv-zoom" key={c.key} style={{transitionDelay:(i*130)+'ms'}}>
            <small>TERSEDIA DI {c.label.toUpperCase()}</small>
            <b>{countStatus(c.key,'tersedia')} produk</b>
            <span>dari {products.length} katalog · {countStatus(c.key,'sold-out')} sold out · {countStatus(c.key,'coming-soon')} coming soon<br/>{c.branch}</span>
            <button onClick={()=>{setCity(c.key);go('katalog')}}>Lihat di {c.label} →</button>
          </div>)}
          <div className="glass rv rv-zoom" style={{transitionDelay:'260ms'}}><small>KATEGORI</small><b>{cats.length-1} kategori</b>
            <span>Print, stiker, banner, merchandise, packaging & offset</span>
            <button onClick={()=>go('katalog')}>Semua kategori →</button></div>
        </div>
      </div>
    </header>

    <section className="section" id="katalog"><div className="wrap">
      <div className="sec-head rv rv-blur"><span className="eyebrow">KATALOG PRODUK</span>
        <h2>Semua produk, harga per kota.</h2>
        <p>Pilih kota dulu — harga dan status ketersediaan mengikuti cabang {cityLabel}.</p></div>

      <div className="city-toggle rv" role="tablist" aria-label="Pilih kota" ref={citySlide.box}>
        <span className="pill-indicator city-ind" style={citySlide.ind} aria-hidden/>
        {CITIES.map((c,i)=><button key={c.key} role="tab" aria-selected={city===c.key}
          ref={el=>{citySlide.items.current[i]=el}}
          className={city===c.key?'on':''} onClick={()=>setCity(c.key)}>
          {c.label}<small>{countStatus(c.key,'tersedia')} tersedia · {countStatus(c.key,'coming-soon')} coming soon</small></button>)}
      </div>

      <div className="toolbar rv">
        <div className="search-pill">
          <svg viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input type="search" placeholder="Cari produk… mis. stiker, banner, kartu nama" value={q}
            onChange={e=>setQ(e.target.value)} aria-label="Cari produk"/>
          {q&&<button className="clear-q" aria-label="Hapus pencarian" onClick={()=>setQ('')}>✕</button>}
        </div>
        <PillSelect ariaLabel="Urutkan" icon="↕" value={sort} onChange={setSort} options={[
          {value:'nama',label:'Nama A–Z',icon:'↕'},
          {value:'murah',label:'Harga termurah',icon:'↓'},
          {value:'mahal',label:'Harga termahal',icon:'↑'},
        ]}/>
        <PillSelect ariaLabel="Filter status" value={statusFilter}
          onChange={v=>setStatusFilter(v as 'semua'|StockStatus)} options={[
          {value:'semua',label:'Semua status',icon:'●'},
          ...STATUS_OPTIONS,
        ]}/>
        <label className={'toggle-pill'+(onlyAvail?' on':'')}>
          <input type="checkbox" checked={onlyAvail} onChange={e=>setOnlyAvail(e.target.checked)}/>
          <span className="track" aria-hidden><i/></span>Hanya yang tersedia
        </label>
      </div>

      <div className="chips rv" ref={chipSlide.box}>
        <span className="pill-indicator chip-ind" style={chipSlide.ind} aria-hidden/>
        {cats.map((c,i)=><button key={c} ref={el=>{chipSlide.items.current[i]=el}}
          className={cat===c?'on':''} onClick={()=>setCat(c)}>{c}</button>)}
      </div>
      <p className="count rv" key={list.length+'-'+city}><b>{list.length} produk</b> ditampilkan · kota {cityLabel}
        {statusFilter!=='semua'&&<> · status {STATUS_LABEL[statusFilter]}</>}</p>

      {list.length===0?<div className="empty rv">Tidak ada produk yang cocok. Coba kata kunci, kategori, atau status lain.</div>:
      <div className="grid" key={city+'|'+cat+'|'+sort+'|'+statusFilter+'|'+onlyAvail}>{list.map((p,i)=>{
        const st=p[city];const other:CityKey=city==='semarang'?'solo':'semarang';
        const otherLabel=other==='semarang'?'Semarang':'Solo';
        return <article className="card rv" key={p.id} style={{transitionDelay:((i%8)*45)+'ms'}}>
          <Art p={p} status={st.status}/>
          <div className="card-body">
            <small className="card-cat">{p.cat}</small>
            <h3>{p.name}</h3>
            <p className="card-desc">{p.desc}</p>
            <p className="eta">⏱ {p.eta}</p>
            <div className="badges">
              <span className={'badge '+st.status}>{STATUS_ICON[st.status]} {STATUS_LABEL[st.status]} di {cityLabel}</span>
              {p[other].status==='tersedia'&&st.status!=='tersedia'&&<span className="badge alt">Tersedia di {otherLabel}</span>}
            </div>
            <div className="price-row"><div><small>Mulai dari</small><b>{rp(st.price)}<span>/{p.unit}</span></b></div></div>
            {st.status==='tersedia'
              ? <button className="pill wa" onClick={()=>openWa({product:p,city,mode:'order'})}>Order via WhatsApp</button>
              : st.status==='coming-soon'
              ? <button className="pill soon-btn" onClick={()=>openWa({product:p,city,mode:'notify'})}>◐ Kabari Saya Saat Ready</button>
              : p[other].status==='tersedia'
              ? <button className="pill outline" onClick={()=>setCity(other)}>Lihat di {otherLabel} →</button>
              : <button className="pill disabled" disabled>Sold Out</button>}
          </div>
        </article>})}
      </div>}
    </div></section>

    <section className="section alt" id="fitur"><div className="wrap">
      <div className="sec-head center rv rv-blur"><span className="eyebrow">FITUR PLATFORM</span>
        <h2>Dibangun untuk alur order percetakan.</h2></div>
      <div className="tabs rv" ref={tabSlide.box}>
        <span className="pill-indicator tab-ind" style={tabSlide.ind} aria-hidden/>
        {tabs.map((t,i)=><button key={t.t} ref={el=>{tabSlide.items.current[i]=el}}
          className={tab===i?'on':''} onClick={()=>setTab(i)}>{t.t}</button>)}
      </div>
      <div className="tab-panel panel-anim" key={tab}>
        <div><h3>{tabs[tab].h}</h3><p>{tabs[tab].d}</p>
          <button className="pill dark" onClick={()=>go('katalog')}>Coba di Katalog</button></div>
        <div className="tab-cards">{tabs[tab].items.map((p,i)=><div className="mini" key={p.id} style={{animationDelay:(i*90)+'ms'}}>
          <Art p={p} status={p[city].status}/><b>{p.name}</b><span>{rp(p[city].price)}/{p.unit} · {STATUS_LABEL[p[city].status]}</span></div>)}</div>
      </div>
      <div className="stats">
        {[[String(products.length),'Produk di katalog'],[String(cats.length-1),'Kategori percetakan'],['2','Kota produksi: Semarang & Solo']]
          .map(([n,t],i)=><div className="stat rv rv-zoom" key={t} style={{transitionDelay:(i*120)+'ms'}}><b>{n}</b><span>{t}</span></div>)}
      </div>
      <p className="fine rv">Angka di atas adalah kemampuan katalog demo ini, bukan klaim omzet atau jumlah pelanggan.</p>
    </div></section>

    <section className="section dark-sec" id="cara"><div className="wrap cara">
      <div className="rv rv-left"><span className="eyebrow light">CARA ORDER</span>
        <h2>Dari katalog<br/>ke WhatsApp,<br/>empat langkah.</h2>
        <svg className="bars" viewBox="0 0 300 120" aria-hidden>{Array.from({length:24},(_,i)=>
          <line key={i} x1={i*13} y1={120} x2={i*13} y2={120-(20+Math.abs(Math.sin(i*.7))*85)}
            style={{transitionDelay:(i*35)+'ms'}}/>)}</svg>
      </div>
      <ol className="steps">
        {[['Pilih kota','Semarang atau Solo — harga dan status ketersediaan menyesuaikan cabang terdekatmu.'],
          ['Temukan produk','Cari atau saring per kategori dan status, cek badge Tersedia / Sold Out / Coming Soon dan harga mulai dari.'],
          ['Pilih admin di bubble chat','Klik Order via WhatsApp, lalu pilih Admin Semarang atau Admin Solo sesuai lokasimu. Pesan produk, kota, dan harga otomatis terisi.'],
          ['Konfirmasi & produksi','Admin cabang konfirmasi detail, file desain, dan jadwal ambil atau kirim.']]
          .map(([t,d],i)=><li className="rv rv-right" key={t} style={{transitionDelay:(i*110)+'ms'}}>
            <small>LANGKAH 0{i+1}</small><h3>{t}</h3><p>{d}</p></li>)}
      </ol>
    </div></section>

    <section className="section"><div className="wrap">
      <div className="sec-head rv rv-blur"><span className="eyebrow">YANG KAMI PERCAYA</span>
        <h2>Commerce yang lebih baik dimulai dari keputusan yang lebih baik.</h2></div>
      <div className="values">
        {[['Data yang rumit harus terasa sederhana.','Katalog 59 produk tetap enak dijelajahi dari HP.','M60 10 L105 75 L15 75 Z M60 32 L85 68 L35 68 Z'],
          ['Sistem harus menunjukkan yang penting.','Status ketersediaan per kota tampil duluan, bukan disembunyikan.','M60 12 a38 38 0 1 0 .1 0 M60 34 a16 16 0 1 0 .1 0'],
          ['Setiap keputusan harus menggerakkan bisnis.','Admin cabang update harga & status, katalog langsung berubah.','M20 78 L48 46 L68 60 L100 24 M84 24 h16 v16']]
          .map(([t,d,path],i)=><div className="value rv" key={t} style={{transitionDelay:(i*130)+'ms'}}>
            <svg viewBox="0 0 120 90" aria-hidden><path d={path}/></svg><h3>{t}</h3><p>{d}</p></div>)}
      </div>
      <div className="testi rv rv-zoom">
        <div className="testi-photo" aria-hidden>“</div>
        <div><p>“Dulu nanya katalog harus nunggu admin balas satu-satu. Sekarang pelanggan cek sendiri produk yang tersedia di Semarang atau Solo, lalu langsung chat.”</p>
        <b>Contoh testimoni</b><span>Data dummy untuk demo — bukan pelanggan asli.</span></div>
      </div>
    </div></section>

    <section className="cta" id="kontak"><div className="wrap cta-in">
      <div className="rv rv-left"><span className="eyebrow light">MULAI SEKARANG</span>
        <h2>Keputusan cerdas berikutnya dimulai di sini.</h2>
        <p>Pilih Admin Semarang atau Admin Solo untuk konfirmasi ketersediaan, kirim file desain, dan jadwal produksi.</p></div>
      <div className="cta-btns rv rv-right">
        <button className="pill white" onClick={()=>openWa({city,mode:'chat'})}>Chat WhatsApp</button>
        <button className="pill outline-light" onClick={()=>go('katalog')}>Lihat Katalog</button>
      </div>
    </div></section>

    <footer><div className="wrap foot">
      <div className="rv"><a className="logo" href="#/home"><img src="logo.svg" alt=""/><b>{settings.brand}</b></a>
        <p>Landing page katalog percetakan Semarang & Solo. Order lewat WhatsApp, data dikelola admin cabang.</p></div>
      <div className="rv" style={{transitionDelay:'90ms'}}><h4>Katalog</h4>{cats.slice(1,5).map(c=><button key={c} onClick={()=>{setCat(c);go('katalog')}}>{c}</button>)}</div>
      <div className="rv" style={{transitionDelay:'180ms'}}><h4>Kota</h4>{CITIES.map(c=><button key={c.key} onClick={()=>{setCity(c.key);go('katalog')}}>{c.label} — {c.branch}</button>)}</div>
      <div className="rv" style={{transitionDelay:'270ms'}}><h4>Platform</h4><button onClick={()=>go('fitur')}>Fitur</button><button onClick={()=>go('cara')}>Cara Order</button><a href="#/admin">Admin Katalog</a></div>
    </div>
    <div className="wrap foot-bottom"><span>© 2026 {settings.brand} · Demo, data dummy</span><span>Nomor WhatsApp Admin Semarang & Solo contoh — ganti di Admin</span></div>
    </footer>
    {waPick&&<WaBubble settings={settings} pick={waPick} closing={waClosing} onClose={closeWa}/>}
    <button type="button" className={'wa-float'+(waPick?' open':'')}
      aria-label={waPick?'Tutup pilihan admin WhatsApp':'Chat WhatsApp, pilih admin Semarang atau Solo'}
      aria-expanded={!!waPick} aria-haspopup="dialog"
      onClick={()=>waPick?closeWa():openWa({city,mode:'chat'})}>
      <span className="wa-3d-wrap" aria-hidden>
        <span className="wa-3d">
          <span className="wa-float-icon wa-ic">
            <svg viewBox="0 0 64 64" focusable="false">
              <path className="wa-glyph-bubble" d="M32 6.5a25.5 25.5 0 0 0-21.8 39L6.5 57.5l12.4-3.6A25.5 25.5 0 1 0 32 6.5Z"/>
              <path className="wa-glyph-phone" d="M23.1 18.7c.8-1.7 1.7-1.8 2.4-1.8h2c.7 0 1.6.2 2 1.6l1 3.3c.2.7 0 1.4-.5 2l-1.4 1.6c2.1 3.7 5 6.6 8.7 8.7l1.6-1.4c.6-.5 1.3-.7 2-.5l3.3 1c1.4.4 1.6 1.3 1.6 2v2c0 .7-.1 1.6-1.8 2.4-7 3.1-22.6-8.5-23.2-18.9-.1-1.7.6-3.3 1.7-4.4Z"/>
            </svg>
          </span>
          <span className="wa-float-icon wa-x">✕</span>
        </span>
        <span className="wa-badge">1</span>
      </span>
      {!waPick&&<span className="wa-float-label" aria-hidden>Chat Admin</span>}
    </button>
  </div>;
}

/* ---------------- Admin ---------------- */
const blank=():Product=>({id:'produk-'+Date.now(),name:'',cat:'Print On Paper',sub:'',unit:'pcs',eta:'1–3 hari kerja',desc:'',
  semarang:{status:'tersedia',price:0},solo:{status:'tersedia',price:0}});

function Admin({products,setProducts,settings,setSettings,say}:any){
  const [q,setQ]=useState('');const [cityFilter,setCityFilter]=useState<'semua'|CityKey>('semua');
  const [editing,setEditing]=useState<Product|null>(null);
  const [confirmDel,setConfirmDel]=useState<Product|null>(null);
  const [imgBusy,setImgBusy]=useState(false);
  const [imgError,setImgError]=useState('');
  const [imgDrag,setImgDrag]=useState(false);
  const imgInput=useRef<HTMLInputElement|null>(null);
  const openEdit=(p:Product)=>{setImgError('');setImgDrag(false);setEditing(JSON.parse(JSON.stringify(p)))};
  const handleImage=async(file?:File|null)=>{
    if(!file||!editing)return;
    setImgBusy(true);setImgError('');
    try{
      const image=await fileToProductImage(file);
      setEditing(cur=>cur?{...cur,image}:cur);
      say('Gambar siap — klik Simpan Produk, gambar langsung tampil di katalog landing.');
    }catch(e:any){setImgError(e?.message||'Gambar gagal diunggah. Coba file lain.')}
    finally{setImgBusy(false);if(imgInput.current)imgInput.current.value=''}
  };
  const list=products.filter((p:Product)=>(!q||(p.name+' '+p.cat+' '+p.sub+' '+p.desc).toLowerCase().includes(q.toLowerCase()))&&
    (cityFilter==='semua'||p[cityFilter].status==='tersedia'));
  useReveal(list.length+'|'+q+'|'+cityFilter,true);
  const patch=(id:string,fn:(p:Product)=>Product)=>setProducts((ps:Product[])=>ps.map(p=>p.id===id?fn({...p,semarang:{...p.semarang},solo:{...p.solo}}):p));
  const setStatus=(p:Product,c:CityKey,s:StockStatus)=>{
    patch(p.id,x=>{x[c].status=s;return x});
    say(`${p.name} di ${c==='semarang'?'Semarang':'Solo'} sekarang ${STATUS_LABEL[s]}`);
  };
  const saveEdit=()=>{
    if(!editing)return;
    if(!editing.name.trim()){say('Nama produk wajib diisi');return}
    const item={...editing,desc:editing.desc.trim()||`${editing.name} — produk percetakan ${settings.brand}, estimasi ${editing.eta}.`};
    setProducts((ps:Product[])=>ps.some(p=>p.id===item.id)?ps.map(p=>p.id===item.id?item:p):[item,...ps]);
    say(item.image?'Produk + gambar tersimpan — gambar tampil di katalog landing':'Produk tersimpan');setEditing(null);
  };
  const statusSelect=(p:Product,c:CityKey)=>
    <PillSelect variant="status" tone={p[c].status} value={p[c].status} options={STATUS_OPTIONS}
      ariaLabel={`Status ${p.name} di ${c==='semarang'?'Semarang':'Solo'}`}
      onChange={v=>setStatus(p,c,v as StockStatus)}/>;
  return <div className="admin">
    <header className="admin-head anim-drop"><div className="wrap admin-head-in">
      <a className="logo" href="#/home"><img src="logo.svg" alt=""/><b>{settings.brand} Admin</b></a>
      <span className="badge alt">DEMO · data tersimpan lokal di browser ini</span>
      <a className="pill dark" href="#/home">← Lihat Landing</a>
    </div></header>
    <div className="wrap">
      <h1 className="rv">Kelola Katalog</h1>
      <p className="admin-sub rv">Update gambar, status (Tersedia / Sold Out / Coming Soon), harga, dan deskripsi per kota (Semarang & Solo). Klik Edit untuk upload gambar produk — gambar menggantikan ilustrasi SVG dan langsung tampil di katalog landing pada browser ini. Untuk produksi multi-admin perlu backend/database + storage gambar.</p>
      <div className="stats admin-stats">
        {[[products.length,'Total produk'],
          [products.filter((p:Product)=>p.semarang.status==='tersedia').length,'Tersedia di Semarang'],
          [products.filter((p:Product)=>p.solo.status==='tersedia').length,'Tersedia di Solo'],
          [products.filter((p:Product)=>p.semarang.status!=='tersedia'||p.solo.status!=='tersedia').length,'Ada status Sold Out / Coming Soon']]
          .map(([n,t],i)=><div className="stat rv rv-zoom" key={t as string} style={{transitionDelay:(i*100)+'ms'}}><b>{n}</b><span>{t}</span></div>)}
      </div>
      <div className="admin-settings rv">
        <label className="set-field"><span className="set-label">Nama brand</span>
          <input value={settings.brand} onChange={e=>setSettings({...settings,brand:e.target.value})}/>
          <small className="set-hint">Nama tampil di landing & bubble chat.</small></label>
        <label className="set-field"><span className="set-label">WhatsApp Admin Semarang <em>(format 62…)</em></span>
          <input value={settings.waSemarang} inputMode="tel" placeholder="62812…"
          onChange={e=>setSettings({...settings,waSemarang:e.target.value.replace(/[^0-9]/g,'')})}/>
          <small className="set-hint">Bubble chat pelanggan yang memilih Semarang masuk ke nomor ini.</small></label>
        <label className="set-field"><span className="set-label">WhatsApp Admin Solo <em>(format 62…)</em></span>
          <input value={settings.waSolo} inputMode="tel" placeholder="62812…"
          onChange={e=>setSettings({...settings,waSolo:e.target.value.replace(/[^0-9]/g,'')})}/>
          <small className="set-hint">Bubble chat pelanggan yang memilih Solo masuk ke nomor ini.</small></label>
        <div className="set-field set-action"><span className="set-label" aria-hidden="true">&nbsp;</span>
          <button className="pill outline" onClick={()=>{if(confirm('Reset katalog ke data dummy awal?')){setProducts(SEED);say('Katalog direset ke dummy awal')}}}>Reset Data Dummy</button>
          <small className="set-hint">Kembalikan katalog ke data dummy awal.</small></div>
      </div>
      <div className="toolbar admin-toolbar rv">
        <div className="search-pill">
          <svg viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input type="search" placeholder="Cari produk di admin…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Cari produk admin"/>
          {q&&<button className="clear-q" aria-label="Hapus pencarian" onClick={()=>setQ('')}>✕</button>}
        </div>
        <PillSelect ariaLabel="Filter kota" value={cityFilter}
          onChange={v=>setCityFilter(v as 'semua'|CityKey)} options={[
          {value:'semua',label:'Semua kota',icon:'●'},
          {value:'semarang',label:'Tersedia di Semarang',icon:'●',tone:'tersedia'},
          {value:'solo',label:'Tersedia di Solo',icon:'●',tone:'tersedia'},
        ]}/>
        <button className="pill dark" onClick={()=>openEdit(blank())}>+ Tambah Produk</button>
      </div>
      <div className="table-wrap rv"><table>
        <colgroup><col className="col-product"/><col className="col-status"/><col className="col-price"/>
          <col className="col-status"/><col className="col-price"/><col className="col-actions"/></colgroup>
        <thead><tr><th>Produk</th><th>Status Semarang</th><th>Harga Semarang</th><th>Status Solo</th><th>Harga Solo</th><th>Aksi</th></tr></thead>
        <tbody>{list.map((p:Product,i:number)=><tr key={p.id} className="row-anim" style={{animationDelay:(Math.min(i,14)*35)+'ms'}}>
          <td><div className="admin-product">
            <button type="button" className="admin-thumb" onClick={()=>openEdit(p)}
              aria-label={`Edit ${p.name}, upload gambar produk`} title="Klik untuk edit / upload gambar">
              <Art p={p}/>
            </button>
            <div><b>{p.name}</b><small>{p.cat} · {p.sub} · /{p.unit}{p.image?' · gambar upload':' · ilustrasi SVG'}</small>
            <small className="td-desc">{p.desc}</small></div>
          </div></td>
          <td data-label="Status Semarang">{statusSelect(p,'semarang')}</td>
          <td data-label="Harga Semarang"><input className="price-input" type="number" min="0" value={p.semarang.price} aria-label={`Harga ${p.name} di Semarang`}
            onChange={e=>patch(p.id,x=>{x.semarang.price=Number(e.target.value)||0;return x})}/></td>
          <td data-label="Status Solo">{statusSelect(p,'solo')}</td>
          <td data-label="Harga Solo"><input className="price-input" type="number" min="0" value={p.solo.price} aria-label={`Harga ${p.name} di Solo`}
            onChange={e=>patch(p.id,x=>{x.solo.price=Number(e.target.value)||0;return x})}/></td>
          <td className="col-actions-cell" data-label="Aksi"><div className="row-actions">
            <button className="pill outline small" onClick={()=>openEdit(p)}>Edit</button>
            <button className="pill danger small" onClick={()=>setConfirmDel(p)}>Hapus</button>
          </div></td>
        </tr>)}</tbody>
      </table>{list.length===0&&<div className="empty">Tidak ada produk yang cocok.</div>}</div>
    </div>

    {editing&&<div className="modal-bg" onClick={()=>setEditing(null)}><div className="modal" onClick={e=>e.stopPropagation()} role="dialog" aria-label="Edit produk">
      <h2>{products.some((p:Product)=>p.id===editing.id)?'Edit Produk':'Tambah Produk'}</h2>
      <label>Nama produk<input value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})} placeholder="mis. Stiker Vinyl Glossy"/></label>
      <label>Deskripsi produk<textarea rows={3} value={editing.desc}
        onChange={e=>setEditing({...editing,desc:e.target.value})}
        placeholder="Jelaskan bahan, keunggulan, dan cocok untuk apa…"/></label>
      <div className="modal-field">Gambar produk
        <div className={'upload-box'+(imgDrag?' drag':'')}
          onDragOver={e=>{e.preventDefault();setImgDrag(true)}}
          onDragLeave={()=>setImgDrag(false)}
          onDrop={e=>{e.preventDefault();setImgDrag(false);handleImage(e.dataTransfer.files?.[0])}}>
          <div className="upload-preview"><Art p={editing}/></div>
          <div className="upload-side">
            <b>{editing.image?'Gambar upload tampil di katalog':'Masih ilustrasi SVG sample'}</b>
            <span>Upload foto produk asli — preview di sini, lalu tampil menggantikan SVG di katalog landing, kartu fitur, dan bubble WhatsApp.</span>
            <div className="upload-actions">
              <button type="button" className="pill dark small" disabled={imgBusy}
                onClick={()=>imgInput.current?.click()}>
                {imgBusy?'Memproses…':editing.image?'Ganti Gambar':'Upload Gambar'}</button>
              {editing.image&&<button type="button" className="pill outline small" disabled={imgBusy}
                onClick={()=>{setEditing({...editing,image:undefined});setImgError('')}}>Hapus, pakai SVG lagi</button>}
            </div>
            <small>JPG / PNG / WebP, maks 10 MB, atau seret file ke kotak ini. Gambar otomatis dikecilkan & dikompres, tersimpan lokal di browser demo ini.</small>
            {imgError&&<small className="upload-error" role="alert">{imgError}</small>}
          </div>
          <input ref={imgInput} type="file" accept="image/*" hidden aria-label="Upload gambar produk"
            onChange={e=>handleImage(e.target.files?.[0])}/>
        </div>
      </div>
      <div className="form-2">
        <label>Kategori<input value={editing.cat} onChange={e=>setEditing({...editing,cat:e.target.value})} list="cats"/>
          <datalist id="cats">{([...new Set(products.map((p:Product)=>p.cat))] as string[]).map((c:string)=><option key={c} value={c}/>)}</datalist></label>
        <label>Subkategori<input value={editing.sub} onChange={e=>setEditing({...editing,sub:e.target.value})}/></label>
        <label>Satuan<input value={editing.unit} onChange={e=>setEditing({...editing,unit:e.target.value})} placeholder="pcs / lembar / m²"/></label>
        <label>Estimasi pengerjaan<input value={editing.eta} onChange={e=>setEditing({...editing,eta:e.target.value})}/></label>
      </div>
      {CITIES.map(c=><fieldset key={c.key}><legend>{c.label}</legend>
        <div className="modal-field">Status di {c.label}
          <PillSelect variant="status wide" tone={editing[c.key].status} value={editing[c.key].status}
            options={STATUS_OPTIONS} ariaLabel={`Status di ${c.label}`}
            onChange={v=>setEditing({...editing,[c.key]:{...editing[c.key],status:v as StockStatus}} as Product)}/>
        </div>
        <label>Harga mulai dari (Rp)<input type="number" min="0" value={editing[c.key].price}
          onChange={e=>setEditing({...editing,[c.key]:{...editing[c.key],price:Number(e.target.value)||0}} as Product)}/></label>
      </fieldset>)}
      <div className="modal-actions">
        <button className="pill outline" onClick={()=>setEditing(null)}>Batal</button>
        <button className="pill dark" onClick={saveEdit}>Simpan Produk</button>
      </div>
    </div></div>}

    {confirmDel&&<div className="modal-bg" onClick={()=>setConfirmDel(null)}><div className="modal small-modal" onClick={e=>e.stopPropagation()} role="alertdialog">
      <h2>Hapus produk?</h2><p><b>{confirmDel.name}</b> akan dihapus dari katalog Semarang & Solo.</p>
      <div className="modal-actions">
        <button className="pill outline" onClick={()=>setConfirmDel(null)}>Batal</button>
        <button className="pill danger" onClick={()=>{setProducts((ps:Product[])=>ps.filter(p=>p.id!==confirmDel.id));say('Produk dihapus');setConfirmDel(null)}}>Ya, Hapus</button>
      </div>
    </div></div>}
  </div>;
}
