// Copies the web game into www/ and swaps the CDN copy of three.js for a bundled one, so the Android app runs offline.
const fs=require('fs'),path=require('path');
const src=path.join(__dirname,'..','index.html'),out=path.join(__dirname,'www');
fs.mkdirSync(out,{recursive:true});
let html=fs.readFileSync(src,'utf8');
const CDN='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
if(!html.includes(CDN))throw new Error('three.js CDN tag not found in index.html');
html=html.replace(CDN,'three.min.js');
// Fill the notch area edge to edge, like the web build does in a phone browser.
html=html.replace('content="width=device-width,initial-scale=1"','content="width=device-width,initial-scale=1,viewport-fit=cover"');
fs.writeFileSync(path.join(out,'index.html'),html);
fs.copyFileSync(require.resolve('three/build/three.min.js'),path.join(out,'three.min.js'));
console.log('www/ ready');
