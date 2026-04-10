const { app, BrowserWindow, Menu, ipcMain, Notification } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

// Start backend
function startBackend() {
  backendProcess = spawn('node', [path.join(__dirname, '..', 'backend', 'server.js')]);
  backendProcess.stdout.on('data', (data) => console.log(`Backend: ${data}`));
  backendProcess.stderr.on('data', (data) => console.error(`Backend error: ${data}`));
}

// Create main window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false
    },
    titleBarStyle: 'hiddenInset',
    title: 'Controle de Contas Fixas',
    backgroundColor: '#f8fafc',
    show: false
  });

  mainWindow.loadURL('http://localhost:3000');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Menu
  const menuTemplate = [
    {
      label: 'Arquivo',
      submenu: [
        {
          label: 'Gerar Lançamentos do Mês',
          accelerator: 'CmdOrCtrl+G',
          click: () => mainWindow.webContents.send('gerar-lancamentos')
        },
        { type: 'separator' },
        { role: 'quit', label: 'Sair' }
      ]
    },
    {
      label: 'Exibir',
      submenu: [
        { role: 'reload', label: 'Recarregar', accelerator: 'CmdOrCtrl+R' },
        { role: 'toggleDevTools', label: 'DevTools', accelerator: 'F12' },
        { type: 'separator' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { role: 'resetZoom' }
      ]
    },
    {
      label: 'Ajuda',
      submenu: [
        {
          label: 'Sobre',
          click: () => {
            app.showAboutPanel();
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC handlers
ipcMain.handle('gerar-lancamentos', async () => {
  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch('http://localhost:3333/api/gerar-lancamentos-mes', {
      method: 'POST'
    });
    const result = await response.json();
    new Notification({
      title: 'Sucesso',
      body: 'Lançamentos do mês gerados!'
    }).show();
    return result;
  } catch (error) {
    new Notification({
      title: 'Erro',
      body: 'Falha ao gerar lançamentos'
    }).show();
    throw error;
  }
});

app.whenReady().then(() => {
  startBackend();
  setTimeout(createWindow, 3000);
});

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
