/**
 * tag.routes.js
 * Define as rotas relacionadas ao gerenciamento de etiquetas (tags).
 * Prefixo registrado no server.js: /tags
 *
 * Endpoints disponíveis:
 *  POST /tags       — Cria uma nova etiqueta
 *  GET  /tags       — Lista todas as etiquetas
 *  PUT  /tags/:id   — Atualiza uma etiqueta existente pelo seu ID
 */

const express = require('express');
const router = express.Router();

const {
  createTag,
  getTags,
  updateTag
} = require('../controllers/tag.controller');

router.post('/', createTag);        // criar etiqueta
router.get('/', getTags);           // listar todas
router.put('/:id', updateTag);      // atualizar por ID

module.exports = router;