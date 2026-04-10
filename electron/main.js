const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');

let mainWindow;
let backendProcess;

function startBackend() {
  const backendPath = path.join(__dirname, 'backend', 'server.js');
  backendProcess = spawn('node', [backendPath], {
    stdio: 'pipe',
    shell: true
  });
  
  backendProcess.stdout.on('data', (data) => console.log(`[Backend] ${data}`));
  backendProcess.stderr.on('data', (data) => console.error(`[Backend Error] ${data}`));
  
  // Aguarda backend ficar pronto
  const checkInterval = setInterval(() => {
    http.get('http://localhost:3333/api/lancamentos', (res) => {
      if (res.statusCode === 200) {
        clearInterval(checkInterval);
        createWindow();
      }
    }).on('error', () => {});
  }, 1000);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'electron', 'icon.png'),
    title: '📊 Controle de Contas Fixas',
    backgroundColor: '#f3f4f6'
  });

  // Menu personalizado
  const menuTemplate = [
    {
      label: '📁 Arquivo',
      submenu: [
        {
          label: '🔄 Gerar Lançamentos do Mês',
          click: () => {
            mainWindow.webContents.send('gerar-lancamentos');
          }
        },
        { type: 'separator' },
        {
          label: '📂 Abrir Pasta de Comprovantes',
          click: () => {
            shell.openPath(path.join(__dirname, 'backend', 'uploads', 'comprovantes'));
          }
        },
        { type: 'separator' },
        { label: '❌ Sair', role: 'quit' }
      ]
    },
    {
      label: '👁️ Visualizar',
      submenu: [
        { label: '🔄 Recarregar', role: 'reload' },
        { label: '🔧 Ferramentas do Desenvolvedor', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: '🔍 Zoom +', role: 'zoomIn' },
        { label: '🔍 Zoom -', role: 'zoomOut' },
        { label: '🔍 Zoom Padrão', role: 'resetZoom' }
      ]
    },
    {
      label: 'ℹ️ Ajuda',
      submenu: [
        {
          label: '📖 Documentação',
          click: () => shell.openExternal('https://github.com/empad/controle-contas')
        },
        { type: 'separator' },
        { label: '📧 Sobre', role: 'about' }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));
  
  // Carrega frontend dev ou build
  mainWindow.loadURL('http://localhost:3000');
  // mainWindow.loadFile(path.join(__dirname, 'frontend', 'dist', 'index.html'));
  
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  startBackend();
});

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});
