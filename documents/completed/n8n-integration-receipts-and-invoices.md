# Continuação: Implementação do Sistema de Automação com n8n e LLM Local

## 6. Implementação Detalhada do LLM Local

Vamos criar um serviço dedicado para a interação com o LLM local:

```typescript
// services/llm.ts
import axios from 'axios';
import FormData from 'form-data';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface ExtractedData {
  estabelecimento: string;
  valor: number;
  data: string; // ISO format
  metodoPagamento?: string;
  itens?: Array<{ nome: string; valor: number }>;
  cartao?: string;
  nsu?: string; // Número Sequencial Único (identificador da transação)
}

class LocalLLMService {
  private ollamaEndpoint: string;
  private modelName: string;
  
  constructor(modelName = 'llama3', endpoint = 'http://localhost:11434') {
    this.ollamaEndpoint = endpoint;
    this.modelName = modelName;
  }
  
  async checkModelAvailability(): Promise<boolean> {
    try {
      const { stdout } = await execAsync('ollama list');
      return stdout.includes(this.modelName);
    } catch (error) {
      console.error('Erro ao verificar modelo disponível:', error);
      return false;
    }
  }
  
  async ensureModelIsAvailable(): Promise<void> {
    const isAvailable = await this.checkModelAvailability();
    if (!isAvailable) {
      console.log(`Modelo ${this.modelName} não encontrado. Realizando download...`);
      try {
        await execAsync(`ollama pull ${this.modelName}`);
        console.log(`Modelo ${this.modelName} baixado com sucesso.`);
      } catch (error) {
        throw new Error(`Falha ao baixar o modelo: ${error.message}`);
      }
    }
  }
  
  async extractFromText(text: string): Promise<ExtractedData> {
    await this.ensureModelIsAvailable();
    
    const prompt = `
      Analise o seguinte recibo e extraia as informações estruturadas:

      ${text}
      
      Retorne APENAS um objeto JSON válido com os seguintes campos (sem incluir nenhum texto adicional):
      - estabelecimento: nome da loja/estabelecimento
      - valor: valor total (número)
      - data: data da compra em formato ISO (YYYY-MM-DD)
      - metodoPagamento: método de pagamento, se disponível
      - cartao: últimos dígitos do cartão, se disponível
      - nsu: número de identificação da transação, se disponível
      - itens: array de itens comprados, se disponível
    `;
    
    try {
      const response = await axios.post(`${this.ollamaEndpoint}/api/generate`, {
        model: this.modelName,
        prompt,
        stream: false,
        format: 'json'
      });
      
      const jsonMatch = response.data.response.match(/```json\s*([\s\S]*?)\s*```/) || 
                        response.data.response.match(/{[\s\S]*?}/);
                        
      const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : response.data.response;
      
      // Limpa e parseia o JSON
      const cleanJson = jsonStr.replace(/^[^{]*/, '').replace(/[^}]*$/, '');
      const data = JSON.parse(cleanJson);
      
      // Validação básica
      if (!data.estabelecimento || !data.valor) {
        throw new Error('Falha ao extrair informações básicas do recibo');
      }
      
      return data;
    } catch (error) {
      console.error('Erro na extração de dados com LLM:', error);
      throw new Error(`Falha ao processar texto com LLM: ${error.message}`);
    }
  }
  
  async extractFromImage(imageBuffer: Buffer): Promise<ExtractedData> {
    // Primeiro fazemos OCR para extrair o texto
    const text = await this.performOCR(imageBuffer);
    
    // Em seguida usamos o LLM para extrair dados estruturados
    return this.extractFromText(text);
  }
  
  private async performOCR(imageBuffer: Buffer): Promise<string> {
    // Podemos usar o Tesseract.js localmente
    // ou chamar um serviço de OCR como o Google Vision ou Azure
    
    // Exemplo com Tesseract.js
    const { createWorker } = require('tesseract.js');
    
    const worker = await createWorker('por');
    const { data: { text } } = await worker.recognize(imageBuffer);
    await worker.terminate();
    
    return text;
  }
}

export const connectToLocalLLM = (model = 'llama3'): LocalLLMService => {
  return new LocalLLMService(model);
};
```

## 7. Interface de Interação e Confirmação

Para melhorar a experiência, vamos implementar um fluxo de confirmação via Telegram:

```typescript
// n8n workflow para confirmação
{
  "nodes": [
    // Após processar com LLM
    {
      "name": "Format Confirmation Message",
      "type": "n8n-nodes-base.function",
      "parameters": {
        "functionCode": `
          const data = $input.json.llmResults;
          
          return {
            json: {
              message: \`✅ *Recibo Detectado*
              
              📍 *Estabelecimento*: ${data.estabelecimento}
              💰 *Valor*: R$ ${data.valor.toFixed(2)}
              📅 *Data*: ${new Date(data.data).toLocaleDateString('pt-BR')}
              ${data.metodoPagamento ? `💳 *Pagamento*: ${data.metodoPagamento}` : ''}
              
              Esta transação está correta? Responda com:
              /sim - Para confirmar
              /editar - Para editar detalhes
              /ignorar - Para descartar\`,
              transactionData: data,
              chatId: $input.json.chatId
            }
          };
        `
      }
    },
    {
      "name": "Send Confirmation Request",
      "type": "n8n-nodes-base.telegram",
      "parameters": {
        "chatId": "={{$node[\"Format Confirmation Message\"].json[\"chatId\"]}}",
        "text": "={{$node[\"Format Confirmation Message\"].json[\"message\"]}}",
        "parseMode": "Markdown",
        "additionalFields": {
          "replyMarkup": {
            "inline_keyboard": [
              [
                { "text": "✅ Confirmar", "callback_data": "confirm" },
                { "text": "✏️ Editar", "callback_data": "edit" },
                { "text": "❌ Ignorar", "callback_data": "ignore" }
              ]
            ]
          }
        }
      }
    },
    {
      "name": "Store Transaction Data",
      "type": "n8n-nodes-base.function",
      "parameters": {
        "functionCode": `
          // Armazena temporariamente os dados da transação
          // para acesso posterior quando o usuário confirmar
          const key = \`transaction_${$input.json.chatId}\`;
          const data = $input.json.transactionData;
          
          // Em produção, usaríamos um Redis ou similar
          // Para prototipagem, usamos variáveis globais do n8n
          $workflow.context.transactions = $workflow.context.transactions || {};
          $workflow.context.transactions[key] = data;
          
          return { json: { success: true } };
        `
      }
    }
  ]
}

// Workflow separado para lidar com as respostas de confirmação
{
  "nodes": [
    {
      "name": "Telegram Callback Trigger",
      "type": "n8n-nodes-base.telegramTrigger",
      "parameters": {
        "updateTypes": ["callback_query"]
      }
    },
    {
      "name": "Get Transaction Data",
      "type": "n8n-nodes-base.function",
      "parameters": {
        "functionCode": `
          const chatId = $input.json.callback_query.from.id;
          const action = $input.json.callback_query.data;
          const key = \`transaction_${chatId}\`;
          
          // Recupera os dados armazenados
          const data = $workflow.context.transactions && 
                      $workflow.context.transactions[key];
          
          if (!data) {
            return { json: { 
              success: false, 
              message: "Dados da transação não encontrados ou expirados.",
              action,
              chatId
            }};
          }
          
          return { json: { 
            success: true,
            action,
            chatId,
            transactionData: data
          }};
        `
      }
    },
    {
      "name": "Handle Action",
      "type": "n8n-nodes-base.switch",
      "parameters": {
        "conditions": [
          { 
            "value1": "={{$node[\"Get Transaction Data\"].json[\"action\"]}}",
            "value2": "confirm"
          },
          { 
            "value1": "={{$node[\"Get Transaction Data\"].json[\"action\"]}}",
            "value2": "edit"
          },
          { 
            "value1": "={{$node[\"Get Transaction Data\"].json[\"action\"]}}",
            "value2": "ignore"
          }
        ]
      }
    },
    {
      "name": "Process Confirmation",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "url": "http://localhost:3333/api/transacoes/recibo",
        "method": "POST",
        "bodyContentType": "json",
        "bodyParameters": {
          "transacao": "={{$node[\"Get Transaction Data\"].json[\"transactionData\"]}}",
          "confirmedByUser": true
        }
      }
    },
    {
      "name": "Edit Transaction Flow",
      // Inicia um fluxo de diálogo para edição dos campos
      // Isso seria implementado como um workflow separado
    },
    {
      "name": "Delete Transaction Data",
      "type": "n8n-nodes-base.function",
      "parameters": {
        "functionCode": `
          const chatId = $input.json.chatId;
          const key = \`transaction_${chatId}\`;
          
          if ($workflow.context.transactions && $workflow.context.transactions[key]) {
            delete $workflow.context.transactions[key];
          }
          
          return { json: { success: true }};
        `
      }
    }
  ]
}
```

## 8. Estratégias Avançadas para Prevenção de Duplicidade

Vamos expandir nosso serviço de deduplicação para lidar com casos complexos:

```typescript
// services/advanced-deduplication.ts
import { fuzzyMatch } from './utils/string';
import { Transacao } from '../models/transacao';

export class AdvancedDuplicidadeService {
  
  private readonly MATCH_THRESHOLD = 0.85; // 85% de similaridade para considerar match
  private readonly TIME_WINDOW_DAYS = 5; // Janela de 5 dias para buscar duplicatas
  
  // Constrói uma "assinatura" da transação combinando múltiplos atributos
  private buildTransactionSignature(transaction: Transacao): string[] {
    const signatures = [];
    
    // Assinatura básica: valor + estabelecimento (aproximado) + data aproximada (±1 dia)
    const valorStr = transaction.valor.toFixed(2);
    const dataBase = new Date(transaction.data);
    
    // Cria variações da data (hoje, ontem, amanhã)
    const dates = [
      new Date(dataBase),
      new Date(dataBase.setDate(dataBase.getDate() - 1)),
      new Date(dataBase.setDate(dataBase.getDate() + 2)) // +2 porque já subtraímos 1
    ];
    
    for (const date of dates) {
      const dateStr = date.toISOString().split('T')[0];
      signatures.push(`${valorStr}|${transaction.estabelecimento}|${dateStr}`);
    }
    
    // Se tiver NSU do cartão, adiciona uma assinatura com isso
    if (transaction.nsu) {
      signatures.push(`nsu:${transaction.nsu}`);
    }
    
    // Se tiver número do cartão, adiciona assinatura com últimos dígitos
    if (transaction.cartao) {
      signatures.push(`cartao:${transaction.cartao}|${valorStr}`);
    }
    
    return signatures;
  }
  
  // Busca por transações similares usando várias estratégias
  async findPotentialDuplicates(transaction: Transacao): Promise<Transacao[]> {
    const signatures = this.buildTransactionSignature(transaction);
    
    // Preparar a busca por data (janela de x dias)
    const dataInicio = new Date(transaction.data);
    dataInicio.setDate(dataInicio.getDate() - this.TIME_WINDOW_DAYS);
    
    const dataFim = new Date(transaction.data);
    dataFim.setDate(dataFim.getDate() + this.TIME_WINDOW_DAYS);
    
    // Busca inicial por transações na janela de tempo
    const transacoesNoPeriodo = await db.transacoes.findMany({
      where: {
        data: {
          gte: dataInicio,
          lte: dataFim
        },
        // Filtro opcional por valor aproximado para reduzir resultados
        valor: {
          gte: transaction.valor * 0.95,
          lte: transaction.valor * 1.05
        }
      }
    });
    
    // Aplicar algoritmos de matching nos resultados
    return transacoesNoPeriodo.filter(t => {
      // Se for exatamente o mesmo NSU, é duplicata
      if (transaction.nsu && t.nsu === transaction.nsu) {
        return true;
      }
      
      // Se for mesmo cartão, mesmo valor, data próxima, é provável duplicata
      if (transaction.cartao && 
          t.cartao === transaction.cartao && 
          Math.abs(t.valor - transaction.valor) < 0.01) {
        return true;
      }
      
      // Compara as assinaturas
      const tSignatures = this.buildTransactionSignature(t);
      for (const sig1 of signatures) {
        for (const sig2 of tSignatures) {
          if (sig1 === sig2) {
            return true;
          }
        }
      }
      
      // Matching fuzzy de estabelecimento + valor exato + data próxima
      if (Math.abs(t.valor - transaction.valor) < 0.01 && 
          fuzzyMatch(t.estabelecimento, transaction.estabelecimento) > this.MATCH_THRESHOLD) {
        return true;
      }
      
      return false;
    });
  }
  
  // Regras específicas para faturas de cartão x recibos de compra
  async resolveTransactionConflict(
    newTransaction: Transacao, 
    existingTransactions: Transacao[]
  ): Promise<{ action: 'insert'|'update'|'ignore', existingId?: string }> {
    
    // Se não houver candidatos, insere nova transação
    if (existingTransactions.length === 0) {
      return { action: 'insert' };
    }
    
    // Ordena por similaridade (do mais similar para o menos)
    const sorted = [...existingTransactions].sort((a, b) => {
      const scoreA = this.calculateSimilarityScore(newTransaction, a);
      const scoreB = this.calculateSimilarityScore(newTransaction, b);
      return scoreB - scoreA; // Maior score primeiro
    });
    
    const mostSimilar = sorted[0];
    const similarityScore = this.calculateSimilarityScore(newTransaction, mostSimilar);
    
    // Se a similaridade for muito alta, é quase certamente duplicata
    if (similarityScore > 0.95) {
      // Decidir entre atualizar ou ignorar
      
      // Regra: Recibo tem precedência sobre fatura se tiver mais detalhes
      if (newTransaction.recibo && mostSimilar.fatura && 
          (newTransaction.itens?.length > 0 || newTransaction.estabelecimento.length > mostSimilar.estabelecimento.length)) {
        return { action: 'update', existingId: mostSimilar.id };
      }
      
      // Regra: Fatura tem precedência se tiver dados do cartão que o recibo não tem
      if (newTransaction.fatura && mostSimilar.recibo && 
          (!mostSimilar.nsu && newTransaction.nsu)) {
        return { action: 'update', existingId: mostSimilar.id };
      }
      
      // Se ambas são do mesmo tipo (dois recibos ou duas faturas), ignora
      if ((newTransaction.recibo && mostSimilar.recibo) || 
          (newTransaction.fatura && mostSimilar.fatura)) {
        return { action: 'ignore' };
      }
      
      // Casos ambíguos - pede confirmação ao usuário (via sistema de callback)
      if (similarityScore > 0.8 && similarityScore <= 0.95) {
        // Em um sistema completo, isso geraria uma notificação para o usuário decidir
        // No protótipo, vamos assumir que é melhor atualizar
        return { action: 'update', existingId: mostSimilar.id };
      }
    }
    
    // Se a similaridade não for alta o suficiente, insere como nova
    return { action: 'insert' };
  }
  
  // Calcula um score de similaridade entre duas transações
  private calculateSimilarityScore(t1: Transacao, t2: Transacao): number {
    let score = 0;
    let factors = 0;
    
    // Similaridade de valor (0-1)
    const valorSimilarity = 1 - Math.min(1, Math.abs(t1.valor - t2.valor) / Math.max(t1.valor, 0.01));
    score += valorSimilarity;
    factors++;
    
    // Similaridade de data (0-1)
    const daysDiff = Math.abs((new Date(t1.data).getTime() - new Date(t2.data).getTime()) / (1000 * 60 * 60 * 24));
    const dataSimilarity = 1 - Math.min(1, daysDiff / 5); // 5 dias = similaridade 0
    score += dataSimilarity;
    factors++;
    
    // Similaridade de estabelecimento (0-1)
    const estabelecimentoSimilarity = fuzzyMatch(t1.estabelecimento, t2.estabelecimento);
    score += estabelecimentoSimilarity;
    factors++;
    
    // NSU identico = match perfeito
    if (t1.nsu && t2.nsu && t1.nsu === t2.nsu) {
      return 1;
    }
    
    // Cartão idêntico adiciona peso
    if (t1.cartao && t2.cartao && t1.cartao === t2.cartao) {
      score += 1;
      factors++;
    }
    
    // Média final
    return score / factors;
  }
}
```

## 9. Expansão do Telegram para WhatsApp

Para migrar do Telegram para WhatsApp, podemos usar o Baileys como middleware no n8n:

```typescript
// Configuração para WhatsApp com n8n
// Precisaremos de um nó personalizado para o n8n

// 1. Instalar o nó customizado
// npm install n8n-nodes-whatsapp-baileys

// 2. Configuração do trigger do WhatsApp
{
  "nodes": [
    {
      "name": "WhatsApp Trigger",
      "type": "n8n-nodes-whatsapp-baileys.whatsappTrigger",
      "parameters": {
        "authentication": "session",
        "sessionId": "finance-bot",
        "events": ["messages.upsert"],
        "messageTypes": ["image", "document", "text"],
        "options": {
          "autoReconnect": true,
          "qrCodeTimeout": 60
        }
      }
    },
    // O resto do fluxo seria similar ao do Telegram
  ]
}

// 3. Adaptação do processador de mensagens para lidar com formato do WhatsApp
{
  "name": "Process WhatsApp Message",
  "type": "n8n-nodes-base.function",
  "parameters": {
    "functionCode": `
      const message = $input.json;
      const isImage = message?.message?.imageMessage;
      const isDocument = message?.message?.documentMessage;
      const isText = message?.message?.conversation;
      
      let contentType = 'unknown';
      let content = null;
      let chatId = message.key.remoteJid;
      
      if (isImage) {
        contentType = 'image';
        // URL para baixar a imagem
        content = message.message.imageMessage;
      } else if (isDocument) {
        contentType = 'document';
        content = message.message.documentMessage;
      } else if (isText) {
        contentType = 'text';
        content = message.message.conversation;
      }
      
      return {
        json: {
          contentType,
          content,
          chatId
        }
      };
    `
  }
}
```

## 10. Documentação e Fluxo de Onboarding para o Usuário

Para facilitar o uso inicial, vamos criar instruções e um fluxo de onboarding:

```typescript
// Mensagem inicial para novos usuários
const welcomeMessage = `
🤖 *Bem-vindo ao Assistente Financeiro!*

Este bot ajuda você a registrar automaticamente suas despesas a partir de comprovantes e recibos. Para começar:

1️⃣ Envie uma foto de um recibo ou comprovante
2️⃣ Confirme os dados extraídos
3️⃣ As transações serão automaticamente registradas em seu app de finanças

📝 *Comandos disponíveis:*
/ajuda - Exibe esta mensagem
/status - Verifica o status da conexão
/configurar - Ajusta preferências de processamento

Para evitar duplicidades, nosso sistema verifica se a transação já existe em sua fatura de cartão. Você sempre poderá revisar antes de confirmar.

Vamos começar? Envie uma foto de um recibo! 📸
`;

// Fluxo para mensagem de boas-vindas no n8n
{
  "nodes": [
    {
      "name": "Telegram Command Trigger",
      "type": "n8n-nodes-base.telegramTrigger",
      "parameters": {
        "updateTypes": ["message"],
        "filters": {
          "message": {
            "command": "/start"
          }
        }
      }
    },
    {
      "name": "Send Welcome Message",
      "type": "n8n-nodes-base.telegram",
      "parameters": {
        "chatId": "={{$node[\"Telegram Command Trigger\"].json[\"message\"][\"chat\"][\"id\"]}}",
        "text": welcomeMessage,
        "parseMode": "Markdown"
      }
    }
  ]
}
```

## 11. Considerações de Segurança e Privacidade

Para garantir a segurança dos dados financeiros:

```typescript
// Implementação de criptografia para dados sensíveis
import crypto from 'crypto';

class DataEncryption {
  private encryptionKey: Buffer;
  private algorithm = 'aes-256-gcm';
  
  constructor(secretKey: string) {
    // Derive uma chave a partir da senha usando PBKDF2
    const salt = process.env.ENCRYPTION_SALT || 'default-salt-change-in-production';
    this.encryptionKey = crypto.pbkdf2Sync(secretKey, salt, 10000, 32, 'sha256');
  }
  
  encrypt(text: string): { encryptedData: string, iv: string, authTag: string } {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.encryptionKey, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag().toString('hex');
    
    return {
      encryptedData: encrypted,
      iv: iv.toString('hex'),
      authTag
    };
  }
  
  decrypt(encryptedData: string, iv: string, authTag: string): string {
    const decipher = crypto.createDecipheriv(
      this.algorithm, 
      this.encryptionKey, 
      Buffer.from(iv, 'hex')
    );
    
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));
    
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

// Uso na API
const encryptionService = new DataEncryption(process.env.ENCRYPTION_KEY);

// Antes de armazenar dados sensíveis
app.post('/api/transacoes/recibo', async (req, res) => {
  // ...processamento anterior
  
  // Criptografa dados sensíveis
  if (transacao.cartao) {
    const encrypted = encryptionService.encrypt(transacao.cartao);
    transacao.cartao = null;
    transacao.cartaoCriptografado = encrypted.encryptedData;
    transacao.cartaoIv = encrypted.iv;
    transacao.cartaoAuthTag = encrypted.authTag;
  }
  
  // Continua o processamento
});
```

## 12. Configuração Completa do Ambiente de Desenvolvimento

```bash
# Criar diretório do projeto
mkdir finance-bot-automation
cd finance-bot-automation

# Inicializar projeto
npm init -y

# Instalar dependências
npm install express dotenv typescript ts-node @types/node @types/express
npm install axios form-data tesseract.js 
npm install ollama better-sqlite3 winston
npm install --save-dev nodemon jest @types/jest

# Configurar TypeScript
npx tsc --init

# Estrutura de diretórios
mkdir -p src/{services,models,routes,utils,config}

# Iniciar servidores locais
# Terminal 1: API backend
npm run dev

# Terminal 2: n8n
n8n start

# Terminal 3: LLM local
ollama run llama3
```

Arquivo de configuração para desenvolvimento (`.env`):

```
# Configurações do servidor
PORT=3000
NODE_ENV=development

# Configurações do banco de dados
DB_PATH=./data/finance.sqlite

# Configurações de criptografia
ENCRYPTION_KEY=chave-secreta-local-de-desenvolvimento
ENCRYPTION_SALT=salt-para-dev-apenas

# Configurações do Telegram
TELEGRAM_BOT_TOKEN=seu_token_do_botfather

# Configurações do LLM
OLLAMA_ENDPOINT=http://localhost:11434
OLLAMA_MODEL=llama3
```

## 13. Testes Automatizados

Vamos criar testes para garantir que o sistema funcione corretamente:

```typescript
// tests/llm-service.test.ts
import { LocalLLMService } from '../src/services/llm';
import fs from 'fs';
import path from 'path';

// Mock para axios
jest.mock('axios');
const axios = require('axios');

describe('LLM Service', () => {
  let llmService: LocalLLMService;
  
  beforeEach(() => {
    llmService = new LocalLLMService('llama3', 'http://mock-ollama-endpoint');
    
    // Mock para respostas do Ollama
    axios.post.mockResolvedValue({
      data: {
        response: `
        {
          "estabelecimento": "Supermercado Exemplo",
          "valor": 157.85,
          "data": "2025-10-10",
          "metodoPagamento": "Cartão de Crédito",
          "cartao": "1234",
          "nsu": "123456789"
        }
        `
      }
    });
  });
  
  test('Deve extrair informações corretamente de texto', async () => {
    const texto = `
      SUPERMERCADO EXEMPLO LTDA
      CNPJ: 12.345.678/0001-90
      
      COMPROVANTE DE PAGAMENTO
      10/10/2025 15:30
      
      VALOR TOTAL: R$ 157,85
      FORMA PGTO: CARTAO CREDITO
      CARTAO: ****1234
      NSU: 123456789
    `;
    
    const resultado = await llmService.extractFromText(texto);
    
    expect(resultado).toHaveProperty('estabelecimento', 'Supermercado Exemplo');
    expect(resultado).toHaveProperty('valor', 157.85);
    expect(resultado).toHaveProperty('data', '2025-10-10');
  });
  
  test('Deve tratar erros de extração', async () => {
    // Mock para simular falha
    axios.post.mockRejectedValueOnce(new Error('Falha na API'));
    
    await expect(llmService.extractFromText('Texto qualquer')).rejects.toThrow();
  });
});

// tests/duplicidade-service.test.ts
import { AdvancedDuplicidadeService } from '../src/services/advanced-deduplication';
import { Transacao } from '../src/models/transacao';

// Mock para o banco de dados
jest.mock('../src/database', () => ({
  transacoes: {
    findMany: jest.fn()
  }
}));

const db = require('../src/database');

describe('Serviço de Deduplicação', () => {
  let service: AdvancedDuplicidadeService;
  
  beforeEach(() => {
    service = new AdvancedDuplicidadeService();
    
    // Reseta os mocks
    jest.clearAllMocks();
  });
  
  test('Deve identificar transações duplicadas por NSU', async () => {
    // Mock de transações no banco
    db.transacoes.findMany.mockResolvedValue([
      {
        id: '123',
        estabelecimento: 'Loja Exemplo',
        valor: 100.0,
        data: new Date('2025-10-10'),
        nsu: '987654',
        recibo: true
      }
    ]);
    
    // Nova transação com mesmo NSU
    const novaTransacao: Transacao = {
      estabelecimento: 'Loja Diferente', // Nome diferente de propósito
      valor: 100.0,
      data: new Date('2025-10-11'), // Data ligeiramente diferente
      nsu: '987654',
      fatura: true
    };
    
    const duplicatas = await service.findPotentialDuplicates(novaTransacao);
    expect(duplicatas).toHaveLength(1);
    
    const resultado = await service.resolveTransactionConflict(novaTransacao, duplicatas);
    expect(resultado.action).toBe('update');
    expect(resultado.existingId).toBe('123');
  });
  
  test('Deve identificar como nova transação quando não há duplicatas', async () => {
    // Mock de transações no banco (vazio)
    db.transacoes.findMany.mockResolvedValue([]);
    
    const novaTransacao: Transacao = {
      estabelecimento: 'Loja Nova',
      valor: 75.5,
      data: new Date('2025-10-12'),
      recibo: true
    };
    
    const duplicatas = await service.findPotentialDuplicates(novaTransacao);
    expect(duplicatas).toHaveLength(0);
    
    const resultado = await service.resolveTransactionConflict(novaTransacao, duplicatas);
    expect(resultado.action).toBe('insert');
  });
});
```

Esta implementação completa fornece um sistema funcional para capturar recibos e faturas automaticamente via Telegram, expandindo para WhatsApp posteriormente. O sistema utiliza LLMs locais para processamento de texto e imagens, implementa estratégias robustas de deduplicação, e inclui fluxos de confirmação para garantir a precisão dos dados.

Com esta solução, você terá um workflow completo e funcionando localmente, facilitando a integração com seu aplicativo de controle financeiro já existente.