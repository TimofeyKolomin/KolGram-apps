const { app, BrowserWindow, shell, Notification, ipcMain, session } = require('electron');
const path = require('path');

const KOLGRAM_URL = process.env.KOLGRAM_URL || 'https://kolgram.relaxdev.ru';

let mainWindow = null;

function showNativeNotification({ title, body, urgency }) {
  if (!Notification.isSupported()) return;
  const iconPath = path.join(__dirname, '..', '..', 'assets', 'icons', 'icon-1024.png');
  const n = new Notification({
    title: title || 'KolGram',
    body: body || '',
    icon: require('fs').existsSync(iconPath) ? iconPath : undefined,
    silent: false,
    urgency: urgency || 'normal'
  });
  n.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      mainWindow.show();
    }
  });
  n.show();
}

function createWindow() {
  const iconPath = path.join(__dirname, '..', '..', 'assets', 'icons', 'icon.ico');
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 420,
    minHeight: 620,
    title: 'KolGram',
    icon: require('fs').existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    const allowed = ['media', 'camera', 'microphone', 'audioCapture', 'videoCapture', 'notifications', 'display-capture', 'fullscreen'];
    callback(allowed.includes(permission));
  });

  session.defaultSession.setPermissionCheckHandler((_webContents, permission) => {
    const allowed = ['media', 'camera', 'microphone', 'audioCapture', 'videoCapture', 'notifications'];
    return allowed.includes(permission);
  });

  mainWindow = win;
  win.loadURL(KOLGRAM_URL);

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(KOLGRAM_URL)) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });
}

ipcMain.on('kolgram:notify', (_event, payload) => {
  if (!payload) return;
  showNativeNotification({
    title: payload.title,
    body: payload.body,
    urgency: payload.kind === 'call' ? 'critical' : 'normal'
  });
});

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('ru.relaxdev.kolgram');
  }
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
