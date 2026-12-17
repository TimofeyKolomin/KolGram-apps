const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('kolgramDesktop', {
  platform: process.platform,
  appName: 'KolGram'
});
