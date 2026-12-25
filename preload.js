const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('shopServer', {
  status: () => ipcRenderer.invoke('srv:status'),
  backupNow: () => ipcRenderer.invoke('srv:backupNow'),
  resetDevPassword: () => ipcRenderer.invoke('srv:resetDev'),
  autostart: () => ipcRenderer.invoke('srv:autostart'),
  setAutostart: (on) => ipcRenderer.invoke('srv:autostart', !!on),
  pickDir: () => ipcRenderer.invoke('srv:pickDir'),
  restore: (name) => ipcRenderer.invoke('srv:restore', name),
  openData: () => ipcRenderer.invoke('srv:openData'),
  firewall: () => ipcRenderer.invoke('srv:firewall'),
  checkUpdate: () => ipcRenderer.invoke('srv:checkUpdate'),
  runUpdate: (url) => ipcRenderer.invoke('srv:runUpdate', url)
});
