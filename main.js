const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs-extra');

let mainWindow;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    titleBarStyle: 'default'
  });

  mainWindow.loadFile('renderer/index.html');
  
  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Ensure data directory exists
function ensureDataDirectory() {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  const itinerariesFile = path.join(dataDir, 'itineraries.json');
  if (!fs.existsSync(itinerariesFile)) {
    fs.writeJsonSync(itinerariesFile, []);
  }
}

// IPC handlers for file operations
ipcMain.handle('read-itineraries', async () => {
  try {
    const itinerariesFile = path.join(__dirname, 'data', 'itineraries.json');
    return await fs.readJson(itinerariesFile);
  } catch (error) {
    return [];
  }
});

ipcMain.handle('write-itineraries', async (event, data) => {
  try {
    const itinerariesFile = path.join(__dirname, 'data', 'itineraries.json');
    await fs.writeJson(itinerariesFile, data, { spaces: 2 });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

app.whenReady().then(() => {
  ensureDataDirectory();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});