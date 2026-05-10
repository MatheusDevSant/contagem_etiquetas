/**
 * tag.controller.js
 * Controller responsável pelo gerenciamento de etiquetas (tags).
 * Uma tag representa um produto físico identificado por um código único.
 * Operações disponíveis: criar, listar todas e atualizar.
 */

const db = require('../db');

// Cria uma nova etiqueta no banco de dados.
// Espera no body: code, description, category, quantity_stock
const createTag = (req, res) => {
  const { code, description, category, quantity_stock } = req.body;

  const sql = `
    INSERT INTO tags (code, description, category, quantity_stock)
    VALUES (?, ?, ?, ?)
  `;

  // Usa parâmetros posicionais (?) para evitar SQL Injection
  db.query(sql, [code, description, category, quantity_stock], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).send({ message: "Erro ao criar etiqueta" });
    }

    res.send({ message: "Etiqueta criada com sucesso" });
  });
};

// Retorna todas as etiquetas cadastradas no banco.
const getTags = (req, res) => {
  const sql = `SELECT * FROM tags`;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).send({ message: "Erro ao buscar etiquetas" });

    res.send(results);
  });
};

// Atualiza os dados de uma etiqueta existente, identificada pelo seu ID.
// O ID vem como parâmetro de rota: PUT /tags/:id
const updateTag = (req, res) => {
  const { id } = req.params;
  const { code, description, category, quantity_stock } = req.body;

  const sql = `
    UPDATE tags
    SET code = ?, description = ?, category = ?, quantity_stock = ?
    WHERE tag_id = ?
  `;

  db.query(sql, [code, description, category, quantity_stock, id], (err) => {
    if (err) return res.status(500).send({ message: "Erro ao atualizar etiqueta" });

    res.send({ message: "Etiqueta atualizada com sucesso" });
  });
};

module.exports = {
  createTag,
  getTags,
  updateTag
};