/**
 * reading.controller.js
 * Controller principal de leitura de QR Code.
 * 
 * Ao receber um QR Code lido, executa o seguinte fluxo:
 *  1. Interpreta o conteúdo do QR (JSON ou texto simples)
 *  2. Busca ou cria a etiqueta (tag) correspondente
 *  3. Busca ou cria o item da requisição relacionado
 *  4. Registra a leitura na tabela `readings`
 *  5. Atualiza a quantidade separada e o flag de divergência do item
 *  6. Decrementa o estoque da tag
 *  7. Atualiza o status geral da requisição (pending / in_progress / completed)
 */

const db = require('../db');

/**
 * Helper que converte as funções de callback do mysql2 em Promises.
 * Isso permite usar async/await no lugar de callbacks aninhados,
 * tornando o código mais legível e fácil de manter.
 */
const query = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
};

const createReading = async (req, res) => {
  try {
    const { request_id, operator_id, device_id, qr_data } = req.body;

    if (!qr_data) {
      return res.status(400).send({ message: "qr_data é obrigatório" });
    }

    // --- 1. Interpretar o conteúdo do QR Code ---
    // Tenta fazer o parse como JSON; se falhar, trata como string simples
    let parsed;
    try {
      parsed = JSON.parse(qr_data);
    } catch {
      parsed = { code: qr_data };
    }

    // Extrai o código identificador, tentando diferentes campos possíveis
    const code = parsed.code || parsed.ref || qr_data;

    // --- 2. Buscar ou criar a TAG correspondente ao código ---
    let tagResult = await query(
      `SELECT * FROM tags WHERE code = ?`,
      [code]
    );

    let tag_id;

    if (tagResult.length === 0) {
      // Tag não existe: cria automaticamente com estoque inicial de 999
      const insertTag = await query(
        `INSERT INTO tags (code, description, category, quantity_stock)
         VALUES (?, ?, ?, 999)`,
        [
          code,
          parsed.product || "Gerado via QR",
          parsed.category || "Automático"
        ]
      );

      tag_id = insertTag.insertId;
    } else {
      // Tag já existe: usa o ID encontrado
      tag_id = tagResult[0].tag_id;
    }

    // --- 3. Buscar ou criar o item da requisição ---
    // Um item representa a relação entre uma requisição e uma tag específica
    let itemResult = await query(
      `SELECT * FROM request_items WHERE request_id = ? AND tag_id = ?`,
      [request_id, tag_id]
    );

    if (itemResult.length === 0) {
      // Item ainda não existe nesta requisição: cria com quantidade solicitada = 1
      await query(
        `INSERT INTO request_items 
         (request_id, tag_id, quantity_requested, quantity_separated)
         VALUES (?, ?, 1, 0)`,
        [request_id, tag_id]
      );

      itemResult = await query(
        `SELECT * FROM request_items WHERE request_id = ? AND tag_id = ?`,
        [request_id, tag_id]
      );
    }

    const item = itemResult[0];

    // Incrementa a quantidade já separada e verifica divergência
    // Divergência ocorre quando se separa mais do que foi solicitado
    const newQuantity = item.quantity_separated + 1;
    const divergence = newQuantity > item.quantity_requested;

    // --- 4. Registrar a leitura no histórico ---
    await query(
    `INSERT INTO readings 
    (request_id, item_id, tag_id, qr_code, operator_id, device_id, success)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
    request_id,
    item.item_id,
    tag_id,
    code,
    operator_id,
    device_id,
    true
    ]
  );

    // --- 5. Atualizar quantidade separada e divergência do item ---
    await query(
      `UPDATE request_items
       SET quantity_separated = ?, divergence = ?
       WHERE item_id = ?`,
      [newQuantity, divergence, item.item_id]
    );

    // --- 6. Decrementar estoque da tag ---
    await query(
      `UPDATE tags
       SET quantity_stock = quantity_stock - 1
       WHERE tag_id = ?`,
      [tag_id]
    );

    // --- 7. Atualizar status geral da requisição ---
    // Soma todos os itens da requisição para calcular o progresso total
    const totals = await query(
      `SELECT 
        SUM(quantity_requested) AS total_requested,
        SUM(quantity_separated) AS total_separated
       FROM request_items
       WHERE request_id = ?`,
      [request_id]
    );

    const totalRequested = totals[0].total_requested || 0;
    const totalSeparated = totals[0].total_separated || 0;

    // Define o status com base no progresso de separação
    let status = "pending";           // nenhum item separado ainda

    if (totalSeparated > 0 && totalSeparated < totalRequested) {
      status = "in_progress";         // separação parcial
    } else if (totalSeparated === totalRequested) {
      status = "completed";           // todos os itens foram separados
    }

    await query(
      `UPDATE requests SET status = ? WHERE request_id = ?`,
      [status, request_id]
    );

    // Retorna um resumo da leitura processada
    res.send({
      message: "Leitura processada com sucesso",
      tag_code: code,
      quantidade_separada: newQuantity,
      quantidade_solicitada: item.quantity_requested,
      divergencia: divergence,
      status
    });

  } catch (error) {
    console.error("ERRO:", error);
    res.status(500).send({ message: "Erro interno no servidor" });
  }
};

module.exports = { createReading };