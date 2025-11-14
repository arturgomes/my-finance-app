# Issue #013: Automação de Recibos e Faturas com n8n e LLM Local

**Prioridade:** P2 (Enhancement)
**Tipo:** Feature/Automation
**Estimativa:** 7-10 dias

## Objetivo

Implementar sistema de automação para captura e processamento de recibos e faturas via Telegram/WhatsApp, utilizando n8n como orquestrador e LLM local (Ollama) para extração de dados, com detecção inteligente de duplicatas.

## Requisitos Funcionais

### 1. Captura de Recibos
- Receber fotos de recibos via Telegram/WhatsApp
- Receber documentos PDF de faturas
- Suportar múltiplos formatos de imagem (JPG, PNG, HEIC)

### 2. Processamento com LLM Local
- OCR para extração de texto de imagens (Tesseract.js)
- LLM local (Ollama + Llama3) para extração estruturada:
  - Estabelecimento
  - Valor total
  - Data da compra
  - Método de pagamento
  - Últimos dígitos do cartão
  - NSU (Número Sequencial Único)
  - Itens comprados (opcional)

### 3. Detecção de Duplicatas
- Verificação por NSU (match exato)
- Verificação por cartão + valor + data (janela de ±5 dias)
- Fuzzy matching de estabelecimento (threshold 85%)
- Cálculo de score de similaridade para resolver conflitos
- Regras de precedência (recibo vs fatura)

### 4. Fluxo de Confirmação
- Mensagem de confirmação com dados extraídos
- Botões inline: Confirmar / Editar / Ignorar
- Fluxo de edição interativo para correções
- Notificação de duplicata encontrada

### 5. Integração com API
- Endpoint: `POST /api/transacoes/recibo`
- Criação automática de transação após confirmação
- Atualização de transação existente (merge de dados)

## Cenários de Teste

### Happy Path
- ✅ Enviar foto de recibo → Dados extraídos corretamente
- ✅ Confirmar dados → Transação criada no sistema
- ✅ Enviar recibo duplicado → Sistema detecta e notifica
- ✅ Enviar fatura PDF → Dados extraídos de texto
- ✅ Recibo + fatura da mesma compra → Sistema identifica e faz merge

### Edge Cases
- ⚠️ Foto desfocada ou com baixa qualidade
- ⚠️ Recibo com texto manuscrito
- ⚠️ Múltiplos recibos na mesma imagem
- ⚠️ Recibo sem data visível
- ⚠️ Estabelecimento com nome genérico ("Loja", "Mercado")
- ⚠️ Valor com formatação não padrão (R$1.234,56 vs 1234.56)
- ⚠️ Recibo de devolução (valor negativo)
- ⚠️ Primeira transação do usuário (sem histórico)
- ⚠️ 2+ transações idênticas legítimas (mesmo dia, mesmo valor)
- ⚠️ NSU ausente ou ilegível

### Error Conditions
- ❌ Ollama offline (fallback: enfileirar para retry)
- ❌ OCR falha completamente (solicitar nova foto)
- ❌ LLM retorna JSON inválido (retry com prompt ajustado)
- ❌ API backend offline (cache local + sync posterior)
- ❌ Timeout no processamento (>60s)
- ❌ Formato de imagem não suportado

### Performance
- 📊 OCR de imagem < 5s
- 📊 Extração LLM < 10s
- 📊 Verificação de duplicatas < 2s
- 📊 Fluxo completo (envio → confirmação) < 20s
- 📊 Processamento em lote (5+ recibos) < 2min

### UX Considerations
- 💡 Feedback imediato ("Processando recibo...")
- 💡 Indicador de progresso (OCR → LLM → Verificação)
- 💡 Preview da imagem na confirmação
- 💡 Mensagens de erro amigáveis
- 💡 Comandos de ajuda (/ajuda, /status)
- 💡 Histórico de últimas 5 transações

## Implementação

### 1. Serviço LLM Local

```typescript
// packages/api/src/services/llm.service.ts

type ExtractedReceiptData = {
  estabelecimento: string;
  valor: number;
  data: string; // ISO format
  metodoPagamento?: string;
  cartao?: string; // últimos 4 dígitos
  nsu?: string;
  itens?: Array<{ nome: string; valor: number }>;
};

class LocalLLMService {
  private ollamaEndpoint: string;
  private modelName: string;

  async extractFromText(text: string): Promise<ExtractedReceiptData>;
  async extractFromImage(imageBuffer: Buffer): Promise<ExtractedReceiptData>;
  async checkModelAvailability(): Promise<boolean>;
  async ensureModelIsAvailable(): Promise<void>;
  private performOCR(imageBuffer: Buffer): Promise<string>;
}
```

### 2. Serviço de Deduplicação Avançada

```typescript
// packages/api/src/services/advanced-deduplication.service.ts

type DuplicateResolution = {
  action: 'insert' | 'update' | 'ignore' | 'ask_user';
  existingId?: string;
  similarityScore?: number;
  reason?: string;
};

class AdvancedDuplicidadeService {
  private buildTransactionSignature(transaction: Transacao): string[];
  async findPotentialDuplicates(transaction: Transacao): Promise<Transacao[]>;
  async resolveTransactionConflict(
    newTransaction: Transacao,
    existingTransactions: Transacao[]
  ): Promise<DuplicateResolution>;
  private calculateSimilarityScore(t1: Transacao, t2: Transacao): number;
}
```

### 3. Workflows n8n

#### Workflow 1: Processamento de Recibo
1. Telegram/WhatsApp Trigger (receber imagem/documento)
2. Validate Input (verificar tipo de arquivo)
3. Download Media (baixar arquivo)
4. Process with LLM (extrair dados)
5. Check Duplicates (verificar duplicatas via API)
6. Format Confirmation Message
7. Send Confirmation Request (com botões inline)
8. Store Transaction Data (cache temporário)

#### Workflow 2: Confirmação do Usuário
1. Callback Trigger (botão clicado)
2. Get Transaction Data (recuperar do cache)
3. Switch (confirmar/editar/ignorar)
4. Process Confirmation → POST /api/transacoes/recibo
5. Delete Transaction Data (limpar cache)
6. Send Success Message

#### Workflow 3: Fluxo de Edição
1. Edit Trigger
2. Ask Which Field (estabelecimento/valor/data)
3. Wait for User Input
4. Update Transaction Data
5. Show Updated Confirmation

### 4. Endpoints da API

```typescript
// packages/api/src/routes/transacao.routes.ts

POST /api/transacoes/recibo
Body: {
  estabelecimento: string;
  valor: number;
  data: string;
  metodoPagamento?: string;
  cartao?: string;
  nsu?: string;
  confirmedByUser: boolean;
}

GET /api/transacoes/verificar-duplicata
Query: {
  valor: number;
  data: string;
  estabelecimento?: string;
  nsu?: string;
  cartao?: string;
}
Response: {
  isDuplicate: boolean;
  matches: Transacao[];
  bestMatch?: {
    id: string;
    similarityScore: number;
  };
}
```

### 5. Segurança e Criptografia

```typescript
// packages/api/src/services/encryption.service.ts

class DataEncryption {
  private encryptionKey: Buffer;
  private algorithm = 'aes-256-gcm';

  encrypt(text: string): {
    encryptedData: string;
    iv: string;
    authTag: string
  };

  decrypt(encryptedData: string, iv: string, authTag: string): string;
}

// Uso para dados sensíveis (número do cartão)
const encrypted = encryptionService.encrypt(transacao.cartao);
transacao.cartaoCriptografado = encrypted.encryptedData;
transacao.cartaoIv = encrypted.iv;
transacao.cartaoAuthTag = encrypted.authTag;
```

## Configuração do Ambiente

### Dependências Backend
```bash
npm install axios form-data tesseract.js
npm install ollama better-sqlite3 winston
npm install --save-dev @types/node
```

### Serviços Externos
- **Ollama**: http://localhost:11434
- **n8n**: http://localhost:5678
- **Telegram Bot**: Token do @BotFather
- **WhatsApp (Baileys)**: n8n-nodes-whatsapp-baileys

### Variáveis de Ambiente
```env
# LLM
OLLAMA_ENDPOINT=http://localhost:11434
OLLAMA_MODEL=llama3

# Telegram
TELEGRAM_BOT_TOKEN=seu_token_aqui

# Criptografia
ENCRYPTION_KEY=chave-secreta-32-bytes
ENCRYPTION_SALT=salt-aleatorio

# n8n
N8N_WEBHOOK_URL=http://localhost:5678/webhook
```

## Ordem de Implementação

### Fase 1: Backend - Serviços Core (3 dias)
1. Implementar LocalLLMService
2. Implementar AdvancedDuplicidadeService
3. Implementar DataEncryption
4. Testes unitários dos serviços

### Fase 2: Backend - API Endpoints (2 dias)
5. Criar endpoint POST /api/transacoes/recibo
6. Criar endpoint GET /api/transacoes/verificar-duplicata
7. Testes de integração

### Fase 3: n8n - Workflows (3 dias)
8. Configurar workflow de processamento de recibo
9. Configurar workflow de confirmação do usuário
10. Configurar workflow de edição
11. Testar fluxo completo

### Fase 4: Migração WhatsApp (2 dias)
12. Instalar n8n-nodes-whatsapp-baileys
13. Adaptar workflows para WhatsApp
14. Testes de compatibilidade

## Critérios de Aceitação

1. ✅ Sistema recebe foto de recibo via Telegram
2. ✅ LLM local extrai dados com >80% de acurácia
3. ✅ Duplicatas são detectadas corretamente (NSU, cartão+valor+data)
4. ✅ Usuário pode confirmar/editar/ignorar transações
5. ✅ Transações são criadas na API após confirmação
6. ✅ Dados sensíveis (cartão) são criptografados
7. ✅ Performance: processamento completo < 20s
8. ✅ Testes unitários (>80% coverage nos serviços)
9. ✅ Workflow n8n documentado e exportável
10. ✅ Comandos de ajuda e onboarding funcionais

## Dependências

- Ollama instalado e rodando localmente
- n8n instalado e configurado
- Bot do Telegram criado e token obtido
- API backend rodando (Issue #001-004)

## Melhorias Futuras

- [ ] Suporte para múltiplos idiomas (OCR multilíngue)
- [ ] Machine Learning para classificação automática de categorias
- [ ] Integração com banco de dados de estabelecimentos (normalização)
- [ ] Processamento em lote (múltiplos recibos de uma vez)
- [ ] Dashboard de estatísticas de extração (acurácia, erros)
- [ ] Suporte para notas fiscais eletrônicas (XML/QR Code)
- [ ] Integração com email (receber faturas por email)
- [ ] API pública para integração com outros apps

## Referências

- [n8n Documentation](https://docs.n8n.io/)
- [Ollama Documentation](https://ollama.ai/docs)
- [Tesseract.js](https://tesseract.projectnaptha.com/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [CLAUDE.md](../../CLAUDE.md) - Padrões de código
