const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  readItineraries: () => ipcRenderer.invoke('read-itineraries'),
  writeItineraries: (data) => ipcRenderer.invoke('write-itineraries', data)
});