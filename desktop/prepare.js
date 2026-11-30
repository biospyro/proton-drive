// Copies the web game into app/ and swaps the CDN copy of three.js for a bundled one, so the desktop build runs offline.
const fs=require('fs'),path=require('path');
const src=path.join(__dirname,'..','index.html'),out=path.join(__dirname,'app');
fs.mkdirSync(out,{recursive:true});
let html=fs.readFileSync(src,'utf8');
html=html.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js');
fs.writeFileSync(path.join(out,'index.html'),html);
fs.copyFileSync(require.resolve('three/build/three.min.js'),path.join(out,'three.min.js'));
console.log('app/ ready');
