// Small bridge so the game's Settings can switch the window to full screen. Nothing else from Node is exposed.
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('grocelDesktop',{
  setFullscreen:on=>ipcRenderer.send('grocel:set-fullscreen',!!on),
  isFullscreen:()=>ipcRenderer.invoke('grocel:is-fullscreen'),
  onFullscreen:cb=>ipcRenderer.on('grocel:fullscreen',(e,on)=>cb(!!on))
});
