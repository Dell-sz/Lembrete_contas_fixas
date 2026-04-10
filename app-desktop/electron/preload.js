const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  gerarLancamentos: () => ipcRenderer.invoke('gerar-lancamentos'),
  onGerarLancamentos: (callback) => ipcRenderer.on('gerar-lancamentos-result', callback)
});
