const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  timerComplete: (modeName) => ipcRenderer.send('timer-complete', modeName)
});
