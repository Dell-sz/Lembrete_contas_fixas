# 🚀 Controle de Contas Fixas - V1 Funcional

## ✅ Setup Rápido (5 minutos)

### 1. Criar Banco MySQL
```
# Abra MySQL Workbench ou phpMyAdmin
# Cole e execute TODO o conteúdo de database.sql
```

### 2. Instalar Dependências
```bash
pip install -r requirements.txt
```

### 3. Configurar Senha
```
# Abra main.py
# Linha ~12: \"password\": \"SUA_SENHA\" 
# Coloque sua senha do root MySQL
```

### 4. Rodar
```bash
python main.py
```

## ✨ O que funciona JÁ

✅ **Abas por loja** + **Visão geral**  
✅ **Marcar pago** + **anexar comprovante**  
✅ **Renomeação auto** (`Loja_Conta_pg_15-Outubro.jpg`)  
✅ **Pastas organizadas** (`C:/ControleContas/comprovantes/Loja/`)  
✅ **Alerta abertura** (pendentes hoje)  
✅ **Dados teste** (2 lojas, contas sample)

## 🎯 Como usar

1. Abra → vê pendentes hoje (alerta)
2. Clique aba loja → lista contas
3. Selecione linha → \"Marcar como Pago\"
4. Escolha comprovante → pronto! 📸

## 📁 Estrutura criada auto
```
C:/ControleContas/comprovantes/
├── Mercado Central/
│   └── Agua_Internet_pg_15-October.jpg
└── Farmácia Popular/
    └── Aluguel_pg_16-October.pdf
```

## 🔧 Próximos (Fale se quiser)
- [ ] Cores (vermelho atrasado)  
- [ ] Botão adicionar/editar  
- [ ] Totais painel geral  
- [ ] Backup auto  

## ❓ Problemas?
```
1. Erro conexão? → Ver senha MySQL + banco criado
2. Sem lojas? → Rode database.sql completo  
3. Pasta não cria? → Permissões Windows
```

**Status: ✅ RODANDO HOJE** 👊

