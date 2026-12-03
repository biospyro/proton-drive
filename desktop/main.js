const {app,BrowserWindow,Menu,shell,ipcMain}=require('electron');
const path=require('path');
function createWindow(){
  const win=new BrowserWindow({width:1600,height:900,minWidth:960,minHeight:600,backgroundColor:'#7fd3d6',autoHideMenuBar:true,title:'Grocel',
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false,preload:path.join(__dirname,'preload.js')}});
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname,'app','index.html'));
  // F11 or Alt+Enter toggles fullscreen; links (codex PDB entries) open in the normal browser
  win.webContents.on('before-input-event',(e,input)=>{if(input.type==='keyDown'&&(input.key==='F11'||(input.alt&&input.key==='Enter'))){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
  // tell the game when fullscreen changes, so the Settings button stays in step (and the choice is remembered)
  const tell=()=>{if(!win.isDestroyed())win.webContents.send('grocel:fullscreen',win.isFullScreen())};
  win.on('enter-full-screen',tell);win.on('leave-full-screen',tell);
  win.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https://'))shell.openExternal(url);return {action:'deny'}});
}
// the Settings > Full screen button (works from a controller too, no user gesture needed)
ipcMain.on('grocel:set-fullscreen',(e,on)=>{const w=BrowserWindow.fromWebContents(e.sender);if(w)w.setFullScreen(!!on)});
ipcMain.handle('grocel:is-fullscreen',e=>{const w=BrowserWindow.fromWebContents(e.sender);return !!(w&&w.isFullScreen())});
app.whenReady().then(()=>{createWindow();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow()})});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
