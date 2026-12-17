const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

// Укажите ваш реальный адрес на хостинге relaxdev (например, https://kolgram.relaxdev.ru)
const KOLGRAM_URL = process.env.KOLGRAM_URL || 'https://kolgram.relaxdev.ru';

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 420,
    minHeight: 620,
    title: 'KolGram',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadURL(KOLGRAM_URL);

  // Внешние ссылки открываем в системном браузере
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(KOLGRAM_URL)) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
