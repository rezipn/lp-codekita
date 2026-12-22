export type CityKey='semarang'|'solo';
export type StockStatus='tersedia'|'sold-out'|'coming-soon';
export type CityStock={status:StockStatus;price:number};
export type Product={id:string;name:string;cat:string;sub:string;unit:string;eta:string;desc:string;image?:string;semarang:CityStock;solo:CityStock};
export const STATUS_LABEL:Record<StockStatus,string>={tersedia:'Tersedia','sold-out':'Sold Out','coming-soon':'Coming Soon'};
export const CITIES:{key:CityKey;label:string;branch:string}[]=[
 {key:'semarang',label:'Semarang',branch:'Gayamsari & Sriwijaya'},
 {key:'solo',label:'Solo',branch:'Serengan, Surakarta'},
];
const RAW:any[]=[
  {id:'print-a3-color',name:'Print A3+ Color',cat:'Print On Paper',sub:'Print A3+',unit:'lembar',eta:'1–3 hari kerja',semarang:{available:true,price:1700},solo:{available:true,price:1700}},
  {id:'print-a3-bw',name:'Print A3+ Black White',cat:'Print On Paper',sub:'Print A3+',unit:'lembar',eta:'1–3 hari kerja',semarang:{available:true,price:800},solo:{available:true,price:800}},
  {id:'long-print',name:'Long Print',cat:'Print On Paper',sub:'Print A3+',unit:'lembar',eta:'1–3 hari kerja',semarang:{available:true,price:7000},solo:{available:true,price:7000}},
  {id:'brosur-a5',name:'Brosur A5',cat:'Print On Paper',sub:'Brosur & Flyer',unit:'paket',eta:'1–3 hari kerja',semarang:{available:true,price:190000},solo:{available:true,price:190000}},
  {id:'brosur-a4',name:'Brosur A4',cat:'Print On Paper',sub:'Brosur & Flyer',unit:'paket',eta:'1–3 hari kerja',semarang:{available:true,price:320000},solo:{available:true,price:320000}},
  {id:'brosur-a6',name:'Brosur A6',cat:'Print On Paper',sub:'Brosur & Flyer',unit:'paket',eta:'1–3 hari kerja',semarang:{available:true,price:120000},solo:{available:false,price:120000}},
  {id:'flyer',name:'Flyer 10x21',cat:'Print On Paper',sub:'Brosur & Flyer',unit:'paket',eta:'1–3 hari kerja',semarang:{available:true,price:150000},solo:{available:true,price:150000}},
  {id:'kartu-nama',name:'Kartu Nama Standart',cat:'Print On Paper',sub:'Kartu Nama',unit:'box',eta:'1–3 hari kerja',semarang:{available:false,price:15000},solo:{available:true,price:15000}},
  {id:'thank-you',name:'Thank You Card',cat:'Print On Paper',sub:'Thank You Card',unit:'box',eta:'1–3 hari kerja',semarang:{available:true,price:25000},solo:{available:true,price:25000}},
  {id:'undangan',name:'Undangan',cat:'Print On Paper',sub:'Undangan dll.',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:2500},solo:{available:true,price:2500}},
  {id:'hang-tag',name:'Hang Tag',cat:'Print On Paper',sub:'Hang Tag',unit:'pack',eta:'1–3 hari kerja',semarang:{available:true,price:35000},solo:{available:true,price:35000}},
  {id:'buku',name:'Buku dan Majalah',cat:'Print On Paper',sub:'Buku & Katalog',unit:'eksemplar',eta:'1–3 hari kerja',semarang:{available:true,price:10000},solo:{available:true,price:10000}},
  {id:'notebook',name:'Notebook',cat:'Print On Paper',sub:'Notebook',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:28000},solo:{available:false,price:28000}},
  {id:'yasin',name:'Buku Yasin',cat:'Print On Paper',sub:'Buku Yasin',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:12000},solo:{available:true,price:12000}},
  {id:'stiker-chromo',name:'Stiker Chromo',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:3400},solo:{available:true,price:3400}},
  {id:'stiker-vinyl',name:'Stiker Vinyl Glossy',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:7300},solo:{available:true,price:7300}},
  {id:'stiker-doff',name:'Stiker Vinyl Doff',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:7300},solo:{available:true,price:7300}},
  {id:'sticker-cutting',name:'Sticker Cutting',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:9000},solo:{available:true,price:9000}},
  {id:'uv-dtf',name:'Stiker UV DTF Timbul',cat:'Print Sticker',sub:'Stiker Timbul - UV DTF',unit:'lembar',eta:'1–3 hari kerja',semarang:{available:false,price:30000},solo:{available:true,price:30000}},
  {id:'sticker-meter',name:'Sticker Per Meter',cat:'Print Sticker',sub:'Sticker Per Meter',unit:'meter',eta:'1–3 hari kerja',semarang:{available:true,price:85000},solo:{available:false,price:85000}},
  {id:'co-card',name:'Co Card',cat:'Print On Paper',sub:'Co Card',unit:'box',eta:'1–3 hari kerja',semarang:{available:true,price:30000},solo:{available:true,price:30000}},
  {id:'stiker-hvs',name:'Stiker HVS',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:3000},solo:{available:true,price:3000}},
  {id:'stiker-craft',name:'Stiker Craft',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:4500},solo:{available:true,price:4500}},
  {id:'stiker-transparant',name:'Stiker Vinyl Transparant',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:8500},solo:{available:true,price:8500}},
  {id:'stiker-gold-glossy',name:'Stiker Gold Glossy',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:12000},solo:{available:true,price:12000}},
  {id:'stiker-gold-doff',name:'Stiker Gold Doff',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:12000},solo:{available:true,price:12000}},
  {id:'stiker-silver-glossy',name:'Stiker Silver Glossy',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:12000},solo:{available:false,price:12000}},
  {id:'stiker-silver-doff',name:'Stiker Silver Doff',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:12000},solo:{available:true,price:12000}},
  {id:'stiker-hologram',name:'Stiker Hologram',cat:'Print Sticker',sub:'Sticker A3+ & Cutting',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:15000},solo:{available:true,price:15000}},
  {id:'kalender-meja',name:'Kalender Meja',cat:'Kalender',sub:'Kalender Meja',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:false,price:35000},solo:{available:true,price:35000}},
  {id:'kalender-dinding',name:'Kalender Dinding',cat:'Kalender',sub:'Kalender Dinding',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:18000},solo:{available:true,price:18000}},
  {id:'mmt',name:'MMT | Spanduk',cat:'Spanduk & Banner',sub:'Spanduk',unit:'m²',eta:'Express 3 jam / reguler 1 hari',semarang:{available:true,price:20000},solo:{available:true,price:20000}},
  {id:'y-banner',name:'Y Banner',cat:'Spanduk & Banner',sub:'Banner Stand',unit:'set',eta:'1–3 hari kerja',semarang:{available:true,price:70000},solo:{available:true,price:70000}},
  {id:'roll-up',name:'Roll Up Banner',cat:'Spanduk & Banner',sub:'Banner Stand',unit:'set',eta:'1–3 hari kerja',semarang:{available:true,price:220000},solo:{available:false,price:220000}},
  {id:'paket-banner',name:'Paket Banner Event',cat:'Spanduk & Banner',sub:'Paket Banner',unit:'paket',eta:'1–3 hari kerja',semarang:{available:true,price:350000},solo:{available:true,price:350000}},
  {id:'poster',name:'Poster',cat:'Large Format',sub:'Poster',unit:'lembar',eta:'1–3 hari kerja',semarang:{available:true,price:45000},solo:{available:true,price:45000}},
  {id:'premium-paper',name:'Premium Paper',cat:'Large Format',sub:'Premium Paper',unit:'lembar',eta:'1–3 hari kerja',semarang:{available:true,price:65000},solo:{available:true,price:65000}},
  {id:'backlite',name:'Backlite',cat:'Large Format',sub:'Backlite',unit:'m²',eta:'Express 3 jam / reguler 1 hari',semarang:{available:true,price:95000},solo:{available:true,price:95000}},
  {id:'company-profile',name:'Company Profile',cat:'Perlengkapan Bisnis',sub:'Bisnis Kit',unit:'eksemplar',eta:'1–3 hari kerja',semarang:{available:true,price:75000},solo:{available:true,price:75000}},
  {id:'lanyard',name:'Lanyard Custom',cat:'Perlengkapan Bisnis',sub:'Bisnis Kit',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:18000},solo:{available:true,price:18000}},
  {id:'map',name:'Map',cat:'Perlengkapan Bisnis',sub:'Bisnis Kit',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:false,price:4500},solo:{available:false,price:4500}},
  {id:'amplop',name:'Amplop',cat:'Perlengkapan Bisnis',sub:'Bisnis Kit',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:2500},solo:{available:true,price:2500}},
  {id:'id-card',name:'ID Card PVC',cat:'Perlengkapan Bisnis',sub:'Kartu & ID',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:8000},solo:{available:true,price:8000}},
  {id:'stiker-label',name:'Stiker Label',cat:'Perlengkapan Bisnis',sub:'Paket Toko',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:3400},solo:{available:true,price:3400}},
  {id:'nota',name:'Nota NCR',cat:'Perlengkapan Bisnis',sub:'Paket Toko',unit:'buku',eta:'1–3 hari kerja',semarang:{available:true,price:45000},solo:{available:true,price:45000}},
  {id:'photobook',name:'Photobook',cat:'Photography',sub:'Photobook',unit:'album',eta:'1–3 hari kerja',semarang:{available:true,price:185000},solo:{available:true,price:185000}},
  {id:'foto-r',name:'Foto R Series',cat:'Photography',sub:'Foto',unit:'lembar',eta:'1–3 hari kerja',semarang:{available:true,price:5000},solo:{available:true,price:5000}},
  {id:'frame',name:'Frame / Spanram',cat:'Photography',sub:'Frame',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:85000},solo:{available:false,price:85000}},
  {id:'mug',name:'Mug Custom',cat:'Merchandise',sub:'Minum',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:35000},solo:{available:true,price:35000}},
  {id:'tumbler',name:'Tumbler Custom UV',cat:'Merchandise',sub:'Minum',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:65000},solo:{available:true,price:65000}},
  {id:'plakat',name:'Plakat Akrilik',cat:'Merchandise',sub:'Akrilik',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:85000},solo:{available:true,price:85000}},
  {id:'pin',name:'Pin Custom',cat:'Merchandise',sub:'Souvenir',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:false,price:5000},solo:{available:true,price:5000}},
  {id:'ganci',name:'Gantungan Kunci',cat:'Merchandise',sub:'Souvenir',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:8000},solo:{available:true,price:8000}},
  {id:'box-packaging',name:'Box Packaging',cat:'Packaging',sub:'Box',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:6500},solo:{available:true,price:6500}},
  {id:'paper-bag',name:'Paper Bag',cat:'Packaging',sub:'Paper Bag',unit:'pcs',eta:'1–3 hari kerja',semarang:{available:true,price:4500},solo:{available:false,price:4500}},
  {id:'label-packaging',name:'Label Packaging',cat:'Packaging',sub:'Label',unit:'lembar A3+',eta:'1–3 hari kerja',semarang:{available:true,price:3400},solo:{available:true,price:3400}},
  {id:'ctcp',name:'CTCP',cat:'Offset Printing',sub:'Mesin Offset',unit:'plate',eta:'1–3 hari kerja',semarang:{available:true,price:35000},solo:{available:true,price:35000}},
  {id:'sm52',name:'SM 52',cat:'Offset Printing',sub:'Mesin Offset',unit:'job',eta:'1–3 hari kerja',semarang:{available:true,price:450000},solo:{available:true,price:450000}},
  {id:'oliver66',name:'Oliver 66',cat:'Offset Printing',sub:'Mesin Offset',unit:'job',eta:'1–3 hari kerja',semarang:{available:true,price:650000},solo:{available:true,price:650000}},];

/* Sample deskripsi + status per kota.
   Status bisa diubah admin: tersedia / sold-out / coming-soon, terpisah Semarang & Solo. */
const COMING_SOON:Record<string,CityKey[]>={ // produk yang belum ready -> Coming Soon, sisanya yang tidak tersedia -> Sold Out
  'uv-dtf':['semarang'],'kalender-meja':['semarang'],'map':['semarang','solo'],'paper-bag':['solo'],
};
const DESC:Record<string,string>={
  'Print On Paper':'Dicetak full color dengan hasil tajam dan warna konsisten. Cocok untuk kebutuhan promosi, dokumen, dan materi acara — kirim file desainmu, kami yang produksi.',
  'Print Sticker':'Stiker dengan potongan rapi mengikuti desain. Tahan untuk label produk, kemasan, dan branding — tinggal tempel, langsung kelihatan profesional.',
  'Kalender':'Kalender custom dengan desain dan foto pilihanmu. Media promosi yang dilihat pelanggan setiap hari sepanjang tahun.',
  'Spanduk & Banner':'Dicetak ukuran besar dengan warna mencolok dan bahan kuat untuk outdoor maupun indoor. Pas untuk promosi toko, event, dan pengumuman.',
  'Large Format':'Cetak format besar resolusi tinggi, detail tetap tajam dari dekat. Cocok untuk display, dekorasi, dan kebutuhan visual berskala besar.',
  'Perlengkapan Bisnis':'Perlengkapan bisnis custom dengan identitas brand kamu. Bikin usaha terlihat rapi dan terpercaya di mata pelanggan.',
  'Photography':'Hasil cetak foto dengan warna akurat dan finishing rapi. Abadikan momen penting jadi pajangan yang layak dipamerkan.',
  'Merchandise':'Merchandise custom untuk souvenir, hadiah, dan promosi brand. Desain bebas, hasil cetak awet dan tidak mudah pudar.',
  'Packaging':'Kemasan custom yang bikin produkmu naik kelas. Desain mengikuti brand, bahan kokoh untuk pengiriman dan display toko.',
  'Offset Printing':'Produksi offset untuk jumlah besar dengan biaya per pcs yang jauh lebih hemat. Warna stabil dari lembar pertama sampai terakhir.',
};
function descFor(p:any):string{
  return `${p.name} — ${DESC[p.cat]||'Produk percetakan berkualitas dengan harga transparan per kota.'} Estimasi pengerjaan ${p.eta}.`;
}
function statusFor(p:any,city:CityKey):StockStatus{
  if(p[city].available)return'tersedia';
  return (COMING_SOON[p.id]||[]).includes(city)?'coming-soon':'sold-out';
}
export const SEED:Product[]=RAW.map(p=>({
  id:p.id,name:p.name,cat:p.cat,sub:p.sub,unit:p.unit,eta:p.eta,desc:descFor(p),
  semarang:{status:statusFor(p,'semarang'),price:p.semarang.price},
  solo:{status:statusFor(p,'solo'),price:p.solo.price},
}));
