import {Fragment,useEffect,useMemo,useState} from 'react';
import {CITIES,SEED,type CityKey,type Product} from './data';

const rp=(n:number)=>'Rp'+Math.round(n||0).toLocaleString('id-ID');
const load=<T,>(k:string,d:T):T=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}};
const save=(k:string,v:any)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const HUES=['#eef3d8','#e9f0e2','#f5efdc','#e6efe9','#f1ead9','#eaf0f2'];
const hue=(s:string)=>HUES[[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%HUES.length];

type Settings={wa:string;brand:string};
const DEF_SETTINGS:Settings={wa:'6281234567890',brand:'Codekita'};

function useReveal(dep:any){
  useEffect(()=>{
    const els=document.querySelectorAll('.rv:not(.in)');
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
    els.forEach(e=>io.observe(e));return()=>io.disconnect();
  },[dep]);
}

export default function App(){
  const [route,setRoute]=useState(()=>location.hash.replace(/^#\/?/,'')||'home');
  const [products,setProducts]=useState<Product[]>(()=>{const old=load<Product[]>('lp-codekita-products-v1',[]);return old.length?old:SEED});
  const [settings,setSettings]=useState<Settings>(()=>load('lp-codekita-settings-v1',DEF_SETTINGS));
  const [toast,setToast]=useState('');
  useEffect(()=>{const f=()=>{setRoute(location.hash.replace(/^#\/?/,'')||'home');window.scrollTo({top:0})};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
  useEffect(()=>save('lp-codekita-products-v1',products),[products]);
  useEffect(()=>save('lp-codekita-settings-v1',settings),[settings]);
  const say=(m:string)=>{setToast(m);window.setTimeout(()=>setToast(''),2600)};
  return <>
    {route==='admin'
      ? <Admin products={products} setProducts={setProducts} settings={settings} setSettings={setSettings} say={say}/>
      : <Landing products={products} settings={settings}/>}
    {toast&&<div className="toast" role="status">{toast}</div>}
  </>;
}

function waLink(settings:Settings,p:Product,city:CityKey){
  const c=CITIES.find(x=>x.key===city)!;
  const msg=`Halo ${settings.brand}, saya mau order *${p.name}* untuk lokasi ${c.label}. Harga katalog ${rp(p[city].price)}/${p.unit}. Mohon info ketersediaan dan cara ordernya. Terima kasih.`;
  return `https://wa.me/${settings.wa.replace(/[^0-9]/g,'')}?text=${encodeURIComponent(msg)}`;
}

function Art({p,big}:{p:Product;big?:boolean}){
  return <div className={'art'+(big?' big':'')} style={{background:hue(p.cat+p.name)}} aria-hidden>
    <svg viewBox="0 0 120 90"><circle cx="92" cy="18" r="26" fill="none" stroke="#8DAA2A" strokeOpacity=".35"/>
    <rect x="26" y="22" width="52" height="46" rx="6" fill="#fff" stroke="#2B3300" strokeOpacity=".25"/>
    <rect x="34" y="32" width="36" height="6" rx="3" fill="#8DAA2A"/><rect x="34" y="44" width="26" height="5" rx="2.5" fill="#2B3300" fillOpacity=".35"/>
    <rect x="34" y="54" width="30" height="5" rx="2.5" fill="#2B3300" fillOpacity=".2"/></svg>
    <span>{p.sub}</span>
  </div>;
}

function Landing({products,settings}:{products:Product[];settings:Settings}){
  const [city,setCity]=useState<CityKey>('semarang');
  const [q,setQ]=useState('');const [cat,setCat]=useState('Semua');
  const [onlyAvail,setOnlyAvail]=useState(false);const [sort,setSort]=useState('nama');
  const [tab,setTab]=useState(0);const [menu,setMenu]=useState(false);
  const cats=useMemo(()=>['Semua',...new Set(products.map(p=>p.cat))],[(products)]);
  const list=useMemo(()=>{
    let l=products.filter(p=>(cat==='Semua'||p.cat===cat)&&(!onlyAvail||p[city].available)&&
      (!q||(p.name+' '+p.cat+' '+p.sub).toLowerCase().includes(q.toLowerCase())));
    l=[...l].sort((a,b)=>sort==='murah'?a[city].price-b[city].price:sort==='mahal'?b[city].price-a[city].price:a.name.localeCompare(b.name));
    return l;
  },[products,cat,q,onlyAvail,sort,city]);
  const availCount=(c:CityKey)=>products.filter(p=>p[c].available).length;
  useReveal(list.length+'-'+city);
  const go=(id:string)=>{setMenu(false);document.getElementById(id)?.scrollIntoView({behavior:'smooth'})};
  const tabs=[
    {t:'Katalog Lengkap',h:'Semua produk, satu halaman',d:'59 produk percetakan dari print A3+ sampai packaging, lengkap dengan harga per kota.',items:products.slice(0,4)},
    {t:'Cek Ketersediaan',h:'Tersedia di kotamu?',d:'Pilih Semarang atau Solo, badge ketersediaan langsung berubah mengikuti data admin cabang.',items:products.slice(14,18)},
    {t:'Order via WhatsApp',h:'Klik, chat, beres',d:'Tombol order membuka WhatsApp dengan pesan produk, kota, dan harga yang sudah terisi.',items:products.slice(32,36)},
  ];
  return <div className="page">
    <header className="hero">
      <svg className="hero-lines" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <circle cx="900" cy="120" r="260"/><circle cx="900" cy="120" r="180"/><circle cx="180" cy="520" r="220"/>
        <path d="M0 480 L1200 180"/></svg>
      <div className="wrap">
        <nav className="nav">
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
        <div className="hero-copy rv in">
          <span className="eyebrow light">KATALOG PERCETAKAN · SEMARANG & SOLO</span>
          <h1>Cetak lebih mudah.<br/>Order lebih cepat.</h1>
          <p>Lihat semua produk, cek ketersediaan dan harga di kotamu, lalu order langsung lewat WhatsApp. Tanpa ribet, tanpa nunggu dibalas katalog.</p>
          <div className="hero-btns">
            <button className="pill white" onClick={()=>go('katalog')}>→ Jelajahi Katalog</button>
            <a className="pill outline-light" href={`https://wa.me/${settings.wa.replace(/[^0-9]/g,'')}`} target="_blank" rel="noreferrer">Chat WhatsApp</a>
          </div>
          <small className="demo-note">DEMO · DATA DUMMY — harga & ketersediaan contoh, dikelola dari halaman Admin.</small>
        </div>
        <div className="glass-row">
          {CITIES.map(c=><div className="glass rv in" key={c.key}>
            <small>TERSEDIA DI {c.label.toUpperCase()}</small>
            <b>{availCount(c.key)} produk</b>
            <span>dari {products.length} produk katalog · {c.branch}</span>
            <button onClick={()=>{setCity(c.key);go('katalog')}}>Lihat di {c.label} →</button>
          </div>)}
          <div className="glass rv in"><small>KATEGORI</small><b>{cats.length-1} kategori</b>
            <span>Print, stiker, banner, merchandise, packaging & offset</span>
            <button onClick={()=>go('katalog')}>Semua kategori →</button></div>
        </div>
      </div>
    </header>

    <section className="section" id="katalog"><div className="wrap">
      <div className="sec-head rv"><span className="eyebrow">KATALOG PRODUK</span>
        <h2>Semua produk, harga per kota.</h2>
        <p>Pilih kota dulu — harga dan ketersediaan mengikuti cabang {city==='semarang'?'Semarang':'Solo'}.</p></div>
      <div className="city-toggle rv" role="tablist" aria-label="Pilih kota">
        {CITIES.map(c=><button key={c.key} role="tab" aria-selected={city===c.key}
          className={city===c.key?'on':''} onClick={()=>setCity(c.key)}>
          {c.label}<small>{availCount(c.key)} tersedia</small></button>)}
      </div>
      <div className="toolbar rv">
        <input type="search" placeholder="Cari produk… mis. stiker, banner, kartu nama" value={q} onChange={e=>setQ(e.target.value)} aria-label="Cari produk"/>
        <select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Urutkan">
          <option value="nama">Nama A–Z</option><option value="murah">Harga termurah</option><option value="mahal">Harga termahal</option>
        </select>
        <label className="check"><input type="checkbox" checked={onlyAvail} onChange={e=>setOnlyAvail(e.target.checked)}/> Hanya yang tersedia</label>
      </div>
      <div className="chips rv">{cats.map(c=><button key={c} className={cat===c?'on':''} onClick={()=>setCat(c)}>{c}</button>)}</div>
      <p className="count rv">{list.length} produk ditampilkan · kota {city==='semarang'?'Semarang':'Solo'}</p>
      {list.length===0?<div className="empty rv">Tidak ada produk yang cocok. Coba kata kunci atau kategori lain.</div>:
      <div className="grid">{list.map((p,i)=>{
        const st=p[city];const other=city==='semarang'?'solo':'semarang';
        return <article className="card rv" key={p.id} style={{transitionDelay:(i%8*40)+'ms'}}>
          <Art p={p}/>
          <div className="card-body">
            <small className="card-cat">{p.cat}</small>
            <h3>{p.name}</h3>
            <p className="eta">⏱ {p.eta}</p>
            <div className="badges">
              <span className={'badge '+(st.available?'ok':'no')}>{st.available?'● Tersedia di '+(city==='semarang'?'Semarang':'Solo'):'○ Belum tersedia di '+(city==='semarang'?'Semarang':'Solo')}</span>
              {p[other].available&&!st.available&&<span className="badge alt">Tersedia di {other==='semarang'?'Semarang':'Solo'}</span>}
            </div>
            <div className="price-row"><div><small>Mulai dari</small><b>{rp(st.price)}<span>/{p.unit}</span></b></div></div>
            {st.available
              ? <a className="pill wa" href={waLink(settings,p,city)} target="_blank" rel="noreferrer">Order via WhatsApp</a>
              : <button className="pill disabled" disabled>Belum Tersedia</button>}
          </div>
        </article>})}
      </div>}
    </div></section>

    <section className="section alt" id="fitur"><div className="wrap">
      <div className="sec-head center rv"><span className="eyebrow">FITUR PLATFORM</span>
        <h2>Dibangun untuk alur order percetakan.</h2></div>
      <div className="tabs rv">{tabs.map((t,i)=><button key={t.t} className={tab===i?'on':''} onClick={()=>setTab(i)}>{t.t}</button>)}</div>
      <div className="tab-panel rv">
        <div><h3>{tabs[tab].h}</h3><p>{tabs[tab].d}</p>
          <button className="pill dark" onClick={()=>go('katalog')}>Coba di Katalog</button></div>
        <div className="tab-cards">{tabs[tab].items.map(p=><div className="mini" key={p.id}><Art p={p}/><b>{p.name}</b><span>{rp(p[city].price)}/{p.unit}</span></div>)}</div>
      </div>
      <div className="stats">
        <div className="stat rv"><b>{products.length}</b><span>Produk di katalog</span></div>
        <div className="stat rv"><b>{cats.length-1}</b><span>Kategori percetakan</span></div>
        <div className="stat rv"><b>2</b><span>Kota produksi: Semarang & Solo</span></div>
      </div>
      <p className="fine rv">Angka di atas adalah kemampuan katalog demo ini, bukan klaim omzet atau jumlah pelanggan.</p>
    </div></section>

    <section className="section dark-sec" id="cara"><div className="wrap cara">
      <div className="rv"><span className="eyebrow light">CARA ORDER</span>
        <h2>Dari katalog<br/>ke WhatsApp,<br/>empat langkah.</h2>
        <svg className="bars" viewBox="0 0 300 120" aria-hidden>{Array.from({length:24},(_,i)=><line key={i} x1={i*13} y1={120} x2={i*13} y2={120-(20+Math.abs(Math.sin(i*.7))*85)}/>)}</svg>
      </div>
      <ol className="steps">
        {[['Pilih kota','Semarang atau Solo — harga dan ketersediaan menyesuaikan cabang terdekatmu.'],
          ['Temukan produk','Cari atau saring per kategori, cek badge ketersediaan dan harga mulai dari.'],
          ['Klik Order via WhatsApp','Pesan otomatis terisi nama produk, kota, dan harga katalog. Tinggal kirim.'],
          ['Konfirmasi & produksi','Admin cabang konfirmasi detail, file desain, dan jadwal ambil atau kirim.']]
          .map(([t,d],i)=><li className="rv" key={t}><small>LANGKAH 0{i+1}</small><h3>{t}</h3><p>{d}</p></li>)}
      </ol>
    </div></section>

    <section className="section"><div className="wrap">
      <div className="sec-head rv"><span className="eyebrow">YANG KAMI PERCAYA</span>
        <h2>Commerce yang lebih baik dimulai dari keputusan yang lebih baik.</h2></div>
      <div className="values">
        {[['Data yang rumit harus terasa sederhana.','Katalog 59 produk tetap enak dijelajahi dari HP.','M60 10 L105 75 L15 75 Z M60 32 L85 68 L35 68 Z'],
          ['Sistem harus menunjukkan yang penting.','Ketersediaan per kota tampil duluan, bukan disembunyikan.','M60 12 a38 38 0 1 0 .1 0 M60 34 a16 16 0 1 0 .1 0'],
          ['Setiap keputusan harus menggerakkan bisnis.','Admin cabang update harga & stok, katalog langsung berubah.','M20 78 L48 46 L68 60 L100 24 M84 24 h16 v16']]
          .map(([t,d,path])=><div className="value rv" key={t}>
            <svg viewBox="0 0 120 90" aria-hidden><path d={path}/></svg><h3>{t}</h3><p>{d}</p></div>)}
      </div>
      <div className="testi rv">
        <div className="testi-photo" aria-hidden>“</div>
        <div><p>“Dulu nanya katalog harus nunggu admin balas satu-satu. Sekarang pelanggan cek sendiri produk yang tersedia di Semarang atau Solo, lalu langsung chat.”</p>
        <b>Contoh testimoni</b><span>Data dummy untuk demo — bukan pelanggan asli.</span></div>
      </div>
    </div></section>

    <section className="cta" id="kontak"><div className="wrap cta-in">
      <div className="rv"><span className="eyebrow light">MULAI SEKARANG</span>
        <h2>Keputusan cerdas berikutnya dimulai di sini.</h2>
        <p>Chat admin cabang untuk konfirmasi ketersediaan, kirim file desain, dan jadwal produksi.</p></div>
      <div className="cta-btns rv">
        <a className="pill white" href={`https://wa.me/${settings.wa.replace(/[^0-9]/g,'')}`} target="_blank" rel="noreferrer">Chat WhatsApp</a>
        <button className="pill outline-light" onClick={()=>go('katalog')}>Lihat Katalog</button>
      </div>
    </div></section>

    <footer><div className="wrap foot">
      <div><a className="logo" href="#/home"><img src="logo.svg" alt=""/><b>{settings.brand}</b></a>
        <p>Landing page katalog percetakan Semarang & Solo. Order lewat WhatsApp, data dikelola admin cabang.</p></div>
      <div><h4>Katalog</h4>{cats.slice(1,5).map(c=><button key={c} onClick={()=>{setCat(c);go('katalog')}}>{c}</button>)}</div>
      <div><h4>Kota</h4>{CITIES.map(c=><button key={c.key} onClick={()=>{setCity(c.key);go('katalog')}}>{c.label} — {c.branch}</button>)}</div>
      <div><h4>Platform</h4><button onClick={()=>go('fitur')}>Fitur</button><button onClick={()=>go('cara')}>Cara Order</button><a href="#/admin">Admin Katalog</a></div>
    </div>
    <div className="wrap foot-bottom"><span>© 2026 {settings.brand} · Demo, data dummy</span><span>Nomor WhatsApp contoh — ganti di Admin</span></div>
    </footer>
    <a className="wa-float" href={`https://wa.me/${settings.wa.replace(/[^0-9]/g,'')}`} target="_blank" rel="noreferrer" aria-label="Chat WhatsApp">WA</a>
  </div>;
}

/* ---------------- Admin ---------------- */
const blank=():Product=>({id:'produk-'+Date.now(),name:'',cat:'Print On Paper',sub:'',unit:'pcs',eta:'1–3 hari kerja',
  semarang:{available:true,price:0},solo:{available:true,price:0}});

function Admin({products,setProducts,settings,setSettings,say}:any){
  const [q,setQ]=useState('');const [cityFilter,setCityFilter]=useState<'semua'|CityKey>('semua');
  const [editing,setEditing]=useState<Product|null>(null);
  const [confirmDel,setConfirmDel]=useState<Product|null>(null);
  const list=products.filter((p:Product)=>(!q||(p.name+' '+p.cat+' '+p.sub).toLowerCase().includes(q.toLowerCase()))&&
    (cityFilter==='semua'||p[cityFilter].available));
  const patch=(id:string,fn:(p:Product)=>Product)=>setProducts((ps:Product[])=>ps.map(p=>p.id===id?fn({...p,semarang:{...p.semarang},solo:{...p.solo}}):p));
  const toggle=(p:Product,c:CityKey)=>{patch(p.id,x=>{x[c].available=!x[c].available;return x});
    say(`${p.name} di ${c==='semarang'?'Semarang':'Solo'} sekarang ${!p[c].available?'tersedia':'tidak tersedia'}`)};
  const saveEdit=()=>{
    if(!editing)return;
    if(!editing.name.trim()){say('Nama produk wajib diisi');return}
    setProducts((ps:Product[])=>ps.some(p=>p.id===editing.id)?ps.map(p=>p.id===editing.id?editing:p):[editing,...ps]);
    say('Produk tersimpan');setEditing(null);
  };
  return <div className="admin">
    <header className="admin-head"><div className="wrap admin-head-in">
      <a className="logo" href="#/home"><img src="logo.svg" alt=""/><b>{settings.brand} Admin</b></a>
      <span className="badge alt">DEMO · data tersimpan lokal di browser ini</span>
      <a className="pill dark" href="#/home">← Lihat Landing</a>
    </div></header>
    <div className="wrap">
      <h1>Kelola Katalog</h1>
      <p className="admin-sub">Update ketersediaan dan harga per kota (Semarang & Solo). Perubahan langsung tampil di landing page pada browser ini. Untuk produksi multi-admin perlu backend/database.</p>
      <div className="stats admin-stats">
        <div className="stat"><b>{products.length}</b><span>Total produk</span></div>
        <div className="stat"><b>{products.filter((p:Product)=>p.semarang.available).length}</b><span>Tersedia di Semarang</span></div>
        <div className="stat"><b>{products.filter((p:Product)=>p.solo.available).length}</b><span>Tersedia di Solo</span></div>
      </div>
      <div className="admin-settings">
        <label>Nama brand<input value={settings.brand} onChange={e=>setSettings({...settings,brand:e.target.value})}/></label>
        <label>Nomor WhatsApp order (format 62…)<input value={settings.wa} inputMode="tel"
          onChange={e=>setSettings({...settings,wa:e.target.value.replace(/[^0-9]/g,'')})}/></label>
        <button className="pill outline" onClick={()=>{if(confirm('Reset katalog ke data dummy awal?')){setProducts(SEED);say('Katalog direset ke dummy awal')}}}>Reset Data Dummy</button>
      </div>
      <div className="toolbar">
        <input type="search" placeholder="Cari produk di admin…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Cari produk admin"/>
        <select value={cityFilter} onChange={e=>setCityFilter(e.target.value as any)} aria-label="Filter kota">
          <option value="semua">Semua kota</option><option value="semarang">Tersedia di Semarang</option><option value="solo">Tersedia di Solo</option>
        </select>
        <button className="pill dark" onClick={()=>setEditing(blank())}>+ Tambah Produk</button>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Produk</th><th>Semarang</th><th>Harga Semarang</th><th>Solo</th><th>Harga Solo</th><th>Aksi</th></tr></thead>
        <tbody>{list.map((p:Product)=><tr key={p.id}>
          <td><b>{p.name}</b><small>{p.cat} · {p.sub} · /{p.unit}</small></td>
          {(['semarang','solo'] as CityKey[]).map(c=><Fragment key={c}>
            <td key={c+'-t'}><button className={'switch '+(p[c].available?'on':'')} role="switch" aria-checked={p[c].available}
              aria-label={`Ketersediaan ${p.name} di ${c}`} onClick={()=>toggle(p,c)}><i/></button>
              <small className="switch-label">{p[c].available?'Tersedia':'Tidak'}</small></td>
            <td key={c+'-p'}><input className="price-input" type="number" min="0" value={p[c].price} aria-label={`Harga ${p.name} di ${c}`}
              onChange={e=>patch(p.id,x=>{x[c].price=Number(e.target.value)||0;return x})}/></td>
          </Fragment>)}
          <td><div className="row-actions">
            <button className="pill outline small" onClick={()=>setEditing(JSON.parse(JSON.stringify(p)))}>Edit</button>
            <button className="pill danger small" onClick={()=>setConfirmDel(p)}>Hapus</button>
          </div></td>
        </tr>)}</tbody>
      </table>{list.length===0&&<div className="empty">Tidak ada produk yang cocok.</div>}</div>
    </div>

    {editing&&<div className="modal-bg" onClick={()=>setEditing(null)}><div className="modal" onClick={e=>e.stopPropagation()} role="dialog" aria-label="Edit produk">
      <h2>{products.some((p:Product)=>p.id===editing.id)?'Edit Produk':'Tambah Produk'}</h2>
      <label>Nama produk<input value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})} placeholder="mis. Stiker Vinyl Glossy"/></label>
      <div className="form-2">
        <label>Kategori<input value={editing.cat} onChange={e=>setEditing({...editing,cat:e.target.value})} list="cats"/>
          <datalist id="cats">{([...new Set(products.map((p:Product)=>p.cat))] as string[]).map((c:string)=><option key={c} value={c}/>)}</datalist></label>
        <label>Subkategori<input value={editing.sub} onChange={e=>setEditing({...editing,sub:e.target.value})}/></label>
        <label>Satuan<input value={editing.unit} onChange={e=>setEditing({...editing,unit:e.target.value})} placeholder="pcs / lembar / m²"/></label>
        <label>Estimasi pengerjaan<input value={editing.eta} onChange={e=>setEditing({...editing,eta:e.target.value})}/></label>
      </div>
      {CITIES.map(c=><fieldset key={c.key}><legend>{c.label}</legend>
        <label className="check"><input type="checkbox" checked={editing[c.key].available}
          onChange={e=>setEditing({...editing,[c.key]:{...editing[c.key],available:e.target.checked}})}/> Tersedia di {c.label}</label>
        <label>Harga mulai dari (Rp)<input type="number" min="0" value={editing[c.key].price}
          onChange={e=>setEditing({...editing,[c.key]:{...editing[c.key],price:Number(e.target.value)||0}})}/></label>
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
