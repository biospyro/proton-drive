// Renders the Android launcher icons, splash screens and Play Store images from cell.svg.js.
// Usage: node icon/render.js   (needs Playwright; run from mobile/)
const {chromium}=require('playwright');const path=require('path');const {fg,bg}=require('./cell.svg.js');
const RES=path.join(__dirname,'..','android','app','src','main','res');const STORE=path.join(__dirname,'store');
const svg=(inner,vb='0 0 108 108')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%">${inner}</svg>`;
const page0=(body,w,h,extra='')=>`<!doctype html><html><head>${extra}<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:transparent}</style></head><body>${body}</body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage();
  async function shot(html,w,h,file,transparent=true){await p.setViewportSize({width:w,height:h});await p.setContent(page0(html,w,h,file.includes('feature')?'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&display=swap">':''),{waitUntil:'networkidle'}).catch(()=>{});await p.screenshot({path:file,omitBackground:transparent});}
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
  await shot(`<div style="width:1024px;height:500px;position:relative;background:linear-gradient(160deg,#a6e6e3,#4fb8bd 70%,#2f8f99);font-family:Fredoka,'Trebuchet MS',sans-serif;overflow:hidden">
    <div style="position:absolute;left:40px;top:40px;width:420px;height:420px">${svg(fg())}</div>
    <svg style="position:absolute;inset:0" width="1024" height="500"><circle cx="900" cy="80" r="22" fill="#fff" opacity=".35"/><circle cx="860" cy="40" r="10" fill="#fff" opacity=".35"/><circle cx="560" cy="440" r="14" fill="#fff" opacity=".3"/><circle cx="980" cy="430" r="8" fill="#fff" opacity=".3"/></svg>
    <div style="position:absolute;left:470px;top:130px;color:#fff;font-weight:700;font-size:132px;line-height:1;text-shadow:0 6px 0 #22343c,5px 0 0 #22343c,-5px 0 0 #22343c,0 -5px 0 #22343c">Grocel</div>
    <div style="position:absolute;left:476px;top:300px;color:#22343c;font-weight:600;font-size:34px;line-height:1.25">Evolve from one microbe<br>to a Hydra in a real pond.</div></div>`,1024,500,`${STORE}/feature-graphic-1024x500.png`,false);
  await b.close();console.log('icons rendered')})();
