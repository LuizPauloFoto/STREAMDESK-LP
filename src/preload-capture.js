const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('cap', {
  onImage: (cb) => ipcRenderer.on('cap-image', (_e, url) => cb(url)),
  done: (rect) => ipcRenderer.send('cap-done', rect)
});
