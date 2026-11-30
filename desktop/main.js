const {app,BrowserWindow,Menu,shell}=require('electron');
const path=require('path');
function createWindow(){
  const win=new BrowserWindow({width:1600,height:900,minWidth:960,minHeight:600,backgroundColor:'#7fd3d6',autoHideMenuBar:true,title:'Proton Drive',
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname,'app','index.html'));
  // F11 or Alt+Enter toggles fullscreen; links (codex PDB entries) open in the normal browser
  win.webContents.on('before-input-event',(e,input)=>{if(input.type==='keyDown'&&(input.key==='F11'||(input.alt&&input.key==='Enter'))){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
  win.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https://'))shell.openExternal(url);return {action:'deny'}});
}
app.whenReady().then(()=>{createWindow();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow()})});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
