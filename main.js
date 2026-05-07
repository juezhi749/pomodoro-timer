const { app, BrowserWindow, ipcMain, Tray, Menu, Notification } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let tray;
let isQuitting = false;

function getAssetPath(name) {
  const p = path.join(__dirname, 'assets', name);
  return fs.existsSync(p) ? p : undefined;
}

function showMainWindow() {
  if (!mainWindow) return;
  mainWindow.show();
  if (mainWindow.isMinimized()) mainWindow.restore();
}

function createWindow() {
  const winOpts = {
    width: 380,
    height: 520,
    resizable: false,
    maximizable: false,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false
  };
  const iconPath = getAssetPath('icon.png');
  if (iconPath) winOpts.icon = iconPath;

  const win = new BrowserWindow(winOpts);
  mainWindow = win;

  win.loadFile('index.html');

  win.once('ready-to-show', () => {
    win.show();
  });

  win.on('minimize', (event) => {
    event.preventDefault();
    win.hide();
  });

  win.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      win.hide();
    }
  });
}

function createTray() {
  const trayIcon = getAssetPath('tray-icon.png');
  if (!trayIcon) return;
  tray = new Tray(trayIcon);
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示',
      click: showMainWindow
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setToolTip('番茄钟');
  tray.setContextMenu(contextMenu);

  tray.on('click', showMainWindow);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      showMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.on('timer-complete', (event, modeName) => {
  if (!Notification.isSupported()) return;
  const notifOpts = {
    title: '番茄钟',
    body: `${modeName} 结束！`
  };
  const iconPath = getAssetPath('icon.png');
  if (iconPath) notifOpts.icon = iconPath;
  new Notification(notifOpts).show();
});
