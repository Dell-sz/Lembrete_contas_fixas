import mysql.connector

try:
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="1234",
        database="controle_contas"
    )
    print("Conectou com sucesso!")
    conn.close()
except Exception as e:
    print("Erro:", e)

