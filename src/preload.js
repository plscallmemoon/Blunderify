const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  call: async (name, ...a) => {
    const r = await ipcRenderer.invoke('call', name, a);
    if (r.err) throw new Error(r.err);
    return r.ok;
  },
  on: (f) => ipcRenderer.on('ev', (_, d) => f(d))
});
