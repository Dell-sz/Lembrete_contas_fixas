CREATE DATABASE controle_contas;

USE controle_contas;

CREATE TABLE lojas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL
);

CREATE TABLE contas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    dia_padrao INT
);

CREATE TABLE lancamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conta_id INT,
    loja_id INT,
    vencimento INT,
    status VARCHAR(20) DEFAULT 'Pendente',
    data_pagamento DATE,
    comprovante TEXT,
    FOREIGN KEY (conta_id) REFERENCES contas(id),
    FOREIGN KEY (loja_id) REFERENCES lojas(id)
);

-- Sample data ESSENCIAL (sistema não abre vazio)
INSERT INTO lojas (nome) VALUES 
('BBF'),
('PDF'),
('Centro'),
('Shopping');

INSERT INTO contas (nome, dia_padrao) VALUES 
('Aluguel', 10),
('FGTS', 20),
('INSS', 20),
('Luz', 9);

-- Exemplo para teste: Aluguel BBF dia 15
INSERT INTO lancamentos (conta_id, loja_id, vencimento, status) VALUES 
(1, 1, 15, 'Pendente');

