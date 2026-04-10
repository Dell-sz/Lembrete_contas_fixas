const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// Caminhos absolutos
const baseDir = __dirname;
const dbDir = path.join(baseDir, 'database');
const uploadsDir = path.join(baseDir, 'uploads');
const comprovantesDir = path.join(uploadsDir, 'comprovantes');

// Criar pastas
[dbDir, uploadsDir, comprovantesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`📁 Pasta criada: ${dir}`);
  }
});

// Configuração de upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const { loja } = req.body;
    const lojaDir = path.join(comprovantesDir, loja || 'geral');
    if (!fs.existsSync(lojaDir)) {
      fs.mkdirSync(lojaDir, { recursive: true });
    }
    cb(null, lojaDir);
  },
  filename: (req, file, cb) => {
    const { conta, loja } = req.body;
    const data = new Date().toISOString().slice(0, 10);
    const ext = path.extname(file.originalname);
    cb(null, `${loja || 'loja'}_${conta || 'conta'}_${data}${ext}`);
  }
});
const upload = multer({ storage });

// Banco de dados
const dbPath = path.join(dbDir, 'database.sqlite');
console.log(`📂 Banco de dados: ${dbPath}`);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Erro ao abrir banco:', err.message);
  } else {
    console.log('✅ Banco de dados conectado');
  }
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS lojas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT UNIQUE
  )`);
  
  db.run(`CREATE TABLE IF NOT EXISTS contas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    dia_vencimento INTEGER
  )`);
  
  db.run(`CREATE TABLE IF NOT EXISTS lancamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    loja_id INTEGER,
    conta_id INTEGER,
    data_vencimento TEXT,
    status TEXT,
    data_pagamento TEXT,
    comprovante TEXT,
    FOREIGN KEY(loja_id) REFERENCES lojas(id),
    FOREIGN KEY(conta_id) REFERENCES contas(id)
  )`);
  
  // Inserir dados padrão
  db.run("INSERT OR IGNORE INTO lojas (nome) VALUES ('BBF'), ('PDF'), ('Centro'), ('Shopping')");
  db.run("INSERT OR IGNORE INTO contas (nome, dia_vencimento) VALUES ('Aluguel', 5), ('FGTS', 7), ('INSS', 20), ('Luz', 10), ('Internet', 15)");
  
  console.log('✅ Tabelas criadas/verificadas');
});

// Rotas
app.get('/api/lancamentos', (req, res) => {
  db.all(`SELECT l.*, lo.nome as loja_nome, c.nome as conta_nome 
          FROM lancamentos l
          JOIN lojas lo ON l.loja_id = lo.id
          JOIN contas c ON l.conta_id = c.id`, (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows || []);
  });
});

app.post('/api/lancamentos/:id/pagar', upload.single('comprovante'), (req, res) => {
  const { id } = req.params;
  const dataPagamento = new Date().toISOString();
  const comprovante = req.file ? req.file.path : null;
  
  db.run(`UPDATE lancamentos 
          SET status = 'Pago', data_pagamento = ?, comprovante = ? 
          WHERE id = ?`, [dataPagamento, comprovante, id], (err) => {
    if (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: true });
  });
});

app.post('/api/gerar-lancamentos-mes', (req, res) => {
  const anoMes = new Date().toISOString().slice(0, 7);
  db.all("SELECT * FROM lojas", (err, lojas) => {
    if (err) return res.status(500).json({ error: err.message });
    db.all("SELECT * FROM contas", (err, contas) => {
      if (err) return res.status(500).json({ error: err.message });
      
      let count = 0;
      let total = lojas.length * contas.length;
      
      lojas.forEach(loja => {
        contas.forEach(conta => {
          const vencimento = `${anoMes}-${String(conta.dia_vencimento).padStart(2, '0')}`;
          db.run(`INSERT OR IGNORE INTO lancamentos (loja_id, conta_id, data_vencimento, status)
                  VALUES (?, ?, ?, 'Pendente')`, [loja.id, conta.id, vencimento], (err) => {
            if (!err && this.changes > 0) count++;
            total--;
            if (total === 0) {
              res.json({ success: true, message: `${count} lançamentos gerados` });
            }
          });
        });
      });
    });
  });
});

app.use('/uploads', express.static(uploadsDir));

const PORT = 3333;
app.listen(PORT, () => {
  console.log(`🔥 Backend rodando em http://localhost:${PORT}`);
});
