const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('salaatApp', Object.freeze({
  name: 'Salaat Glass',
  version: '1.0.0',
  platform: process.platform
}));