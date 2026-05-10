/**
 * scan.controller.js
 * Controller responsável por receber uma imagem em base64,
 * decodificar o QR Code contido nela e encaminhar os dados
 * para o fluxo de leitura já existente em reading.controller.js.
 *
 * Bibliotecas utilizadas:
 *  - Jimp: manipulação de imagens (leitura de buffer)
 *  - qrcode-reader: decodificação do QR Code a partir do bitmap da imagem
 */

const Jimp = require('jimp');
const QrCode = require('qrcode-reader');

// Reutiliza a função de registro de leitura do controller de readings
const { createReading } = require('./reading.controller');

const scanImage = async (req, res) => {
  try {
    const { image, request_id, operator_id, device_id } = req.body;

    // Valida se a imagem foi enviada no corpo da requisição
    if (!image) {
      return res.status(400).send({ message: "Imagem não enviada" });
    }

    // Converte a string base64 recebida em um Buffer binário
    // para que o Jimp consiga processar a imagem
    const buffer = Buffer.from(image, 'base64');

    // Lê o buffer como imagem usando o Jimp
    const img = await Jimp.read(buffer);

    // Instancia o decodificador de QR Code
    const qr = new QrCode();

    // Define a função de callback que será executada após a decodificação
    qr.callback = async (err, value) => {
      // Se não detectou nenhum QR Code válido na imagem, retorna erro
      if (err || !value) {
        return res.status(400).send({ message: "QR não detectado" });
      }

      const qr_data = value.result;

      // Injeta o resultado do QR no body da requisição e repassa
      // para o controller de leitura, reutilizando toda a lógica existente
      req.body.qr_data = qr_data;

      return createReading(req, res);
    };

    // Inicia a decodificação usando o bitmap da imagem carregada pelo Jimp
    qr.decode(img.bitmap);

  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Erro ao processar imagem" });
  }
};

module.exports = { scanImage };