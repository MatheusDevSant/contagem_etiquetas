/**
 * request.controller.js
 * Controller responsável pelo gerenciamento de requisições de separação de itens.
 *
 * Uma requisição representa uma ordem de trabalho que contém uma lista de
 * etiquetas (tags) a serem separadas por um operador. Cada requisição possui
 * um status que evolui conforme os itens são lidos: pending → in_progress → completed.
 *
 * Operações disponíveis: criar requisição (com itens), listar todas e buscar por ID.
 */

const db = require('../db');

// Cria uma nova requisição e, opcionalmente, já insere os itens vinculados a ela.
// Espera no body: reference_code, operator_id e items (array de { tag_id, quantity_requested })
const createRequest = (req, res) => {
  const { reference_code, operator_id, items } = req.body;

  // Insere a requisição com status inicial 'pending'
  const sql = `
    INSERT INTO requests (reference_code, status, operator_id)
    VALUES (?, 'pending', ?)
  `;

  db.query(sql, [reference_code, operator_id], (err, result) => {
    if (err) return res.status(500).send({ message: "Erro ao criar requisição" });

    const request_id = result.insertId;

    const itemSql = `
      INSERT INTO request_items (request_id, tag_id, quantity_requested)
      VALUES ?
    `;

    if (items && items.length > 0) {
      // Transforma o array de itens em um array de arrays para o INSERT em lote
      // Formato aceito pelo mysql2: VALUES ? com [[v1, v2], [v3, v4], ...]
      const values = items.map(item => [
        request_id,
        item.tag_id,
        item.quantity_requested
      ]);

      db.query(itemSql, [values], (err) => {
        if (err) return res.status(500).send({ message: "Erro ao inserir itens" });

        res.send({
          message: "Requisição criada com sucesso",
          request_id
        });
      });
    } else {
      // Permite criar uma requisição sem itens (podem ser adicionados depois)
      res.send({
        message: "Requisição criada sem itens",
        request_id
      });
    }
  });
};

// Retorna todas as requisições cadastradas no banco.
const getRequests = (req, res) => {
  db.query("SELECT * FROM requests", (err, results) => {
    if (err) return res.status(500).send({ message: "Erro ao buscar requisições" });

    res.send(results);
  });
};

// Busca uma requisição específica pelo ID, incluindo seus itens e dados das tags.
// Usa JOIN entre requests, request_items e tags para montar o objeto completo.
const getRequestById = (req, res) => {
  const { id } = req.params;

  // Query com JOIN triplo para trazer todos os dados em uma única consulta
  const sql = `
    SELECT 
      r.request_id,
      r.reference_code,
      r.status,
      r.created_at,
      ri.tag_id,
      ri.quantity_requested,
      ri.quantity_separated,
      ri.divergence,
      t.code,
      t.description
    FROM requests r
    JOIN request_items ri ON r.request_id = ri.request_id
    JOIN tags t ON ri.tag_id = t.tag_id
    WHERE r.request_id = ?
  `;

  db.query(sql, [id], (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).send({
        success: false,
        message: "Erro ao buscar requisição"
      });
    }

    if (results.length === 0) {
      return res.status(404).send({
        success: false,
        message: "Requisição não encontrada"
      });
    }

    // Monta um objeto estruturado separando os dados da requisição dos seus itens.
    // Como o JOIN retorna uma linha por item, os dados da requisição se repetem;
    // por isso usamos results[0] para os campos da requisição e iteramos para os itens.
    const requestData = {
      request_id: results[0].request_id,
      reference_code: results[0].reference_code,
      status: results[0].status,
      created_at: results[0].created_at,
      items: []
    };

    results.forEach(row => {
      requestData.items.push({
        tag_id: row.tag_id,
        code: row.code,
        description: row.description,
        quantity_requested: row.quantity_requested,
        quantity_separated: row.quantity_separated,
        // !! converte o valor do banco (0 ou 1) para booleano true/false
        divergence: !!row.divergence
      });
    });

    res.send({
      success: true,
      data: requestData
    });
  });
};

module.exports = {
  createRequest,
  getRequests,
  getRequestById
};