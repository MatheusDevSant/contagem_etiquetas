/**
 * reading.routes.js
 * Define as rotas relacionadas à leitura de QR Code.
 * Prefixo registrado no server.js: /leitura-etiqueta
 *
 * Endpoints disponíveis:
 *  POST /leitura-etiqueta/scan  — Registra a leitura de um QR Code
 */

const express = require('express');
const router = express.Router();

const { createReading } = require('../controllers/reading.controller');

// Rota principal de leitura: recebe o QR Code no body e processa todo o fluxo
router.post('/scan', createReading);

module.exports = router;