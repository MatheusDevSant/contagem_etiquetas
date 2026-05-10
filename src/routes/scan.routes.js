/**
 * scan.routes.js
 * Define as rotas relacionadas ao scan de QR Code por imagem.
 * Prefixo registrado no server.js: /scan-image
 *
 * Endpoints disponíveis:
 *  POST /scan-image   — Recebe uma imagem em base64, decodifica o QR Code
 *                       e registra a leitura automaticamente
 */

const express = require('express');
const router = express.Router();

const { scanImage } = require('../controllers/scan.controller');

// Rota única: todo o processamento de imagem e registro é feito no controller
router.post('/', scanImage);

module.exports = router;