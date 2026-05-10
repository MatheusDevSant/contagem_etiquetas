/**
 * server.js
 * Ponto de entrada da aplicação.
 * Inicializa o servidor Express, registra os middlewares globais
 * e conecta cada conjunto de rotas ao seu prefixo de URL.
 */

const express = require('express');
const cors = require('cors');

// Cria a instância principal do Express
const app = express();

// --- Middlewares globais ---
// Habilita requisições de origens diferentes (ex: app mobile ou frontend separado)
app.use(cors());
// Permite que o servidor leia o corpo das requisições no formato JSON
app.use(express.json());

// --- Importação das rotas ---
// Cada arquivo de rotas agrupa os endpoints de um recurso específico
const readingRoutes = require('./routes/reading.routes'); // leitura de QR Code
const requestRoutes = require('./routes/request.routes'); // requisições
const tagRoutes = require('./routes/tag.routes');         // etiquetas
const scanRoutes = require('./routes/scan.routes');       // scan de imagem

// --- Registro das rotas com seus prefixos ---
// Cada prefixo define o caminho base dos endpoints daquele recurso
app.use('/leitura-etiqueta', readingRoutes); // ex: POST /leitura-etiqueta/scan
app.use('/requests', requestRoutes);         // ex: GET  /requests
app.use('/tags', tagRoutes);                 // ex: POST /tags
app.use('/scan-image', scanRoutes);          // ex: POST /scan-image

// Inicia o servidor na porta 3000, acessível em qualquer interface de rede
app.listen(3000, '0.0.0.0', () => {
  console.log('Servidor rodando na porta 3000');
});