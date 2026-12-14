// Renders the Android launcher icons, splash screens and Play Store images from cell.svg.js.
// Usage: node icon/render.js   (needs Playwright; run from mobile/)
const {chromium}=require('playwright');const path=require('path');const {fg,bg,lens,defs,wordmark}=require('./cell.svg.js');
const RES=path.join(__dirname,'..','android','app','src','main','res');const STORE=path.join(__dirname,'store');
const svg=(inner,vb='0 0 108 108')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%">${inner}</svg>`;
const page0=(body,w,h,extra='')=>`<!doctype html><html><head>${extra}<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:transparent}</style></head><body>${body}</body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage();
  async function shot(html,w,h,file,transparent=true){await p.setViewportSize({width:w,height:h});await p.setContent(page0(html,w,h,/store|build/.test(file)?'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&display=swap">':''),{waitUntil:'networkidle'}).catch(()=>{});await p.screenshot({path:file,omitBackground:transparent});}
  const full=svg(bg()+fg()),round=svg(`<clipPath id="c"><circle cx="54" cy="54" r="54"/></clipPath><g clip-path="url(#c)">${bg()}${fg()}</g>`);
  // legacy icons show the middle 72/108 of the adaptive art, like a launcher does
  const legacy=svg(`<clipPath id="r"><rect x="18" y="18" width="72" height="72" rx="14"/></clipPath><g clip-path="url(#r)">${bg()}${fg()}</g>`,'18 18 72 72');
  const legacyRound=svg(`<clipPath id="c"><circle cx="54" cy="54" r="36"/></clipPath><g clip-path="url(#c)">${bg()}${fg()}</g>`,'18 18 72 72');
  for(const [d,s] of [['mdpi',48],['hdpi',72],['xhdpi',96],['xxhdpi',144],['xxxhdpi',192]]){
    await shot(legacy,s,s,`${RES}/mipmap-${d}/ic_launcher.png`);
    await shot(legacyRound,s,s,`${RES}/mipmap-${d}/ic_launcher_round.png`);
    await shot(svg(fg()),s*2.25,s*2.25,`${RES}/mipmap-${d}/ic_launcher_foreground.png`);}
  for(const f of ['drawable/splash.png','drawable-land-hdpi/splash.png','drawable-land-mdpi/splash.png','drawable-land-xhdpi/splash.png','drawable-land-xxhdpi/splash.png','drawable-land-xxxhdpi/splash.png','drawable-port-hdpi/splash.png','drawable-port-mdpi/splash.png','drawable-port-xhdpi/splash.png','drawable-port-xxhdpi/splash.png','drawable-port-xxxhdpi/splash.png']){
    const sz=require('fs').readFileSync(`${RES}/${f}`);const w=sz.readUInt32BE(16),h=sz.readUInt32BE(20),m=Math.min(w,h)*0.45;
    await shot(`<div style="width:${w}px;height:${h}px;background:#7fd3d6;display:grid;place-items:center"><div style="width:${m}px;height:${m}px">${svg(fg())}</div></div>`,w,h,`${RES}/${f}`,false);}
  require('fs').mkdirSync(STORE,{recursive:true});
  await shot(svg(bg()+fg()),512,512,`${STORE}/play-icon-512.png`,false);
  // desktop app icon (electron-builder picks up desktop/build/icon.png) and a 256 px icon for Steam
  const DESK=path.join(__dirname,'..','..','desktop','build');require('fs').mkdirSync(DESK,{recursive:true});
  const rounded=svg(`<clipPath id="rr"><rect x="4" y="4" width="100" height="100" rx="22"/></clipPath><g clip-path="url(#rr)">${bg()}</g>${fg('d')}`);
  await shot(rounded,1024,1024,`${DESK}/icon.png`);await shot(rounded,256,256,`${STORE}/steam-icon-256.png`);
  await shot(svg(wordmark(),'0 0 520 140'),1040,280,`${STORE}/wordmark-1040x280.png`);
  // key art for wide store images: water, rays, drifting food, the lens on the left and the wordmark on the right
  const keyArt=(W,H,lensS,tag)=>{const h=H/108;return `<div style="width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Fredoka,'Trebuchet MS',sans-serif">
    <svg style="position:absolute;inset:0" width="${W}" height="${H}" viewBox="0 0 ${108*W/H} 108" preserveAspectRatio="none">${defs('k')}<rect width="${108*W/H}" height="108" fill="url(#wk)"/>
      <g opacity=".14" fill="#d8fff8"><path d="M${30*W/H} 0 h14 l20 108 h-24 Z"/><path d="M${70*W/H} 0 h8 l14 108 h-12 Z"/><path d="M${12*W/H} 0 h10 l10 108 h-14 Z"/></g>
      ${Array.from({length:18},(_,i)=>`<circle cx="${((i*37)%100)/100*108*W/H}" cy="${(i*53)%108}" r="${0.6+(i%4)*0.5}" fill="${i%3?'#fff':'#ffd95a'}" opacity="${i%3?0.3:0.8}"/>`).join('')}</svg>
    <svg style="position:absolute;left:${H*0.06}px;top:${(H-lensS)/2}px" width="${lensS}" height="${lensS}" viewBox="-34 -34 68 68">${defs('L')}${lens('L')}</svg>
    <svg style="position:absolute;left:${H*0.06+lensS*1.02}px;top:${H*0.5-(W-lensS-H*0.14)*140/520*0.62}px" width="${W-lensS-H*0.14}" height="${(W-lensS-H*0.14)*140/520}" viewBox="0 0 520 140">${wordmark()}</svg>
    ${tag?`<div style="position:absolute;left:${H*0.06+lensS*1.06}px;right:${H*0.06}px;top:${H*0.5+(W-lensS-H*0.14)*140/520*0.5}px;color:#e9fffb;font-weight:600;font-size:${Math.round(H*0.06)}px;line-height:1.2;text-shadow:0 2px 0 #16303a">${tag}</div>`:''}</div>`};
  await shot(keyArt(1024,500,400,'Evolve from one microbe to a Hydra in a real pond.'),1024,500,`${STORE}/feature-graphic-1024x500.png`,false);
  await shot(keyArt(616,353,290,'Pond life evolution'),616,353,`${STORE}/steam-main-capsule-616x353.png`,false);
  await shot(keyArt(460,215,180,''),460,215,`${STORE}/steam-header-capsule-460x215.png`,false);
  await b.close();console.log('icons rendered')})();
