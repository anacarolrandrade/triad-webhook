
const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;

// Configurações da Z-API com as credenciais fornecidas
const Z_API_URL = "https://api.z-api.io/instances/3E6112AB467E1176414BC6679F2203F3/token/388CFD6814717D095585204D/send-text";

// Simples analisador de mensagem usando regex
function interpretarMensagem(mensagem) {
  const procedimentos = ["limpeza", "canal", "clareamento", "avaliação"];
  const dias = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  const encontrado = {
    procedimento: procedimentos.find(p => mensagem.toLowerCase().includes(p)) || "procedimento não identificado",
    dia: dias.find(d => mensagem.toLowerCase().includes(d)) || "dia não identificado"
  };

  return encontrado;
}

// Enviar resposta para o paciente via Z-API
async function enviarMensagem(numero, mensagem) {
  try {
    await axios.post(Z_API_URL, {
      phone: numero,
      message: mensagem
    });
  } catch (error) {
    console.error("Erro ao enviar mensagem:", error.message);
  }
}

// Rota Webhook para receber mensagens do WhatsApp
app.post("/webhook", async (req, res) => {
  const { message, phone, name } = req.body;

  console.log("Mensagem recebida:", message, "de", phone);

  const interpretado = interpretarMensagem(message);
  const resposta = `Oi ${name || ""}! Você quer agendar uma ${interpretado.procedimento} para ${interpretado.dia}, certo? Em breve confirmaremos os horários disponíveis.`;

  await enviarMensagem(phone, resposta);
  res.sendStatus(200);
});

// Inicializa o servidor
app.listen(PORT, () => {
  console.log("Webhook rodando na porta", PORT);
});
