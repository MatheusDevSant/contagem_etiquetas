/**
 * request.routes.js
 * Define as rotas relacionadas ao gerenciamento de requisições.
 * Prefixo registrado no server.js: /requests
 *
 * Endpoints disponíveis:
 *  POST /requests       — Cria uma nova requisição (com ou sem itens)
 *  GET  /requests       — Lista todas as requisições
 *  GET  /requests/:id   — Busca uma requisição específica com seus itens
 */

const express = require('express');
const router = express.Router();

const {
  createRequest,
  getRequests,
  getRequestById
} = require('../controllers/request.controller');

router.post('/', createRequest);       // criar requisição
router.get('/', getRequests);          // listar todas
router.get('/:id', getRequestById);   // buscar por ID

module.exports = router;