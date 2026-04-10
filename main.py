import tkinter as tk
from tkinter import ttk, filedialog, messagebox
import mysql.connector
import shutil
import os
from datetime import datetime

# ===== CONFIG - SENHA ATUALIZADA =====
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "1234",
    "database": "controle_contas"
}

BASE_PATH = r"C:\ControleContas\comprovantes"

# ===== DB =====
def conectar():
    try:
        return mysql.connector.connect(**DB_CONFIG)
    except mysql.connector.Error as err:
        messagebox.showerror("Erro DB", f"Erro de conexão: {err}\nVerifique: MySQL rodando? DB criado? Senha?")
        return None

# resto do código igual...
# ===== GARANTIR PASTAS =====
def criar_pastas():
    if not os.path.exists(BASE_PATH):
        os.makedirs(BASE_PATH)

    conn = conectar()
    if not conn:
        return
    cursor = conn.cursor()
    cursor.execute("SELECT nome FROM lojas")
    lojas = cursor.fetchall()

    for loja in lojas:
        pasta = os.path.join(BASE_PATH, loja[0])
        if not os.path.exists(pasta):
            os.makedirs(pasta)

    conn.close()

# ===== RENOMEAR COMPROVANTE =====
def gerar_nome(loja, conta, data, caminho_original):
    ext = os.path.splitext(caminho_original)[1]
    data_str = data.strftime("%d-%B")
    nome = f"{loja}_{conta}_pg_{data_str}{ext}"
    return nome.replace(" ", "_")

# ===== MARCAR COMO PAGO =====
def pagar(id_lancamento, loja, conta):
    caminho = filedialog.askopenfilename(title="Selecione comprovante")

    if not caminho:
        return

    data = datetime.now()
    nome_arquivo = gerar_nome(loja, conta, data, caminho)

    destino = os.path.join(BASE_PATH, loja, nome_arquivo)

    try:
        shutil.copy(caminho, destino)
    except Exception as e:
        messagebox.showerror("Erro", f"Falha ao copiar arquivo: {e}")
        return

    conn = conectar()
    if not conn:
        return
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE lancamentos
        SET status='Pago',
            data_pagamento=%s,
            comprovante=%s
        WHERE id=%s
    """, (data.date(), destino, id_lancamento))

    conn.commit()
    conn.close()

    messagebox.showinfo("Sucesso!", "Conta marcada como paga e comprovante salvo!")

# ===== LISTAR =====
def carregar(tree, loja_id=None):
    for i in tree.get_children():
        tree.delete(i)

    conn = conectar()
    if not conn:
        return
    cursor = conn.cursor()

    if loja_id:
        cursor.execute("""
        SELECT l.id, lojas.nome, contas.nome, l.vencimento, l.status
        FROM lancamentos l
        JOIN lojas ON l.loja_id = lojas.id
        JOIN contas ON l.conta_id = contas.id
        WHERE lojas.id = %s
        """, (loja_id,))
    else:
        cursor.execute("""
        SELECT l.id, lojas.nome, contas.nome, l.vencimento, l.status
        FROM lancamentos l
        JOIN lojas ON l.loja_id = lojas.id
        JOIN contas ON l.conta_id = contas.id
        """)

    for row in cursor.fetchall():
        tree.insert("", "end", values=row)

    conn.close()

# ===== UI =====
root = tk.Tk()
root.title("🚀 Controle de Contas Fixas - V1")
root.geometry("900x700")

notebook = ttk.Notebook(root)
notebook.pack(fill="both", expand=True)

# ===== VISÃO GERAL =====
frame_geral = ttk.Frame(notebook)
notebook.add(frame_geral, text="📊 Visão Geral")

tree_geral = ttk.Treeview(frame_geral, columns=("ID","Loja","Conta","Venc","Status"), show="headings")
for col in ("ID","Loja","Conta","Venc","Status"):
    tree_geral.heading(col, text=col)
    tree_geral.column(col, width=140)

scrollbar = ttk.Scrollbar(frame_geral, orient="vertical", command=tree_geral.yview)
tree_geral.configure(yscrollcommand=scrollbar.set)
tree_geral.pack(side="left", fill="both", expand=True)
scrollbar.pack(side="right", fill="y")

# ===== CARREGAR LOJAS E ABAS =====
lojas = []
try:
    conn = conectar()
    if conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id, nome FROM lojas ORDER BY nome")
        lojas = cursor.fetchall()
        conn.close()
except:
    pass

if not lojas:
    messagebox.showwarning("Aviso", "Sem lojas encontradas.\n1. Execute database.sql no MySQL\n2. Verifique conexão")

abas = {}

for loja_id, nome in lojas:
    frame = ttk.Frame(notebook)
    notebook.add(frame, text=nome)

    tree = ttk.Treeview(frame, columns=("ID","Loja","Conta","Venc","Status"), show="headings")
    for col in ("ID","Loja","Conta","Venc","Status"):
        tree.heading(col, text=col)
        tree.column(col, width=140)

    scrollbar_loja = ttk.Scrollbar(frame, orient="vertical", command=tree.yview)
    tree.configure(yscrollcommand=scrollbar_loja.set)
    tree.pack(side="left", fill="both", expand=True)
    scrollbar_loja.pack(side="right", fill="y")

    def pagar_selecionado(tree=tree, loja=nome, loja_id=loja_id):
        item = tree.selection()
        if not item:
            messagebox.showwarning("Aviso", "Selecione uma conta da lista!")
            return

        dados = tree.item(item)["values"]
        pagar(dados[0], loja, dados[2])
        carregar(tree, loja_id)

    btn_frame = tk.Frame(frame)
    btn_frame.pack(fill="x", padx=10, pady=10)
    
    tk.Button(btn_frame, text="💰 Marcar como Pago + Comprovante", 
              command=pagar_selecionado, bg="#4CAF50", fg="white", 
              font=("Arial", 10, "bold"), height=2).pack(side="left", padx=5)

    abas[loja_id] = tree

# ===== INICIALIZAÇÃO =====
criar_pastas()
carregar(tree_geral)

for loja_id, tree in abas.items():
    carregar(tree, loja_id)

# Alerta pendentes hoje
def alerta_abertura():
    conn = conectar()
    if conn:
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM lancamentos WHERE status='Pendente' AND vencimento = DAY(CURDATE())")
        pendentes_hoje = cursor.fetchone()[0]
        conn.close()
        if pendentes_hoje > 0:
            messagebox.showwarning("⚠️ Pendentes Hoje", f"{pendentes_hoje} conta(s) vence(m) hoje!")

alerta_abertura()

root.mainloop()

