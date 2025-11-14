# PRD - Sistema de Processamento Automático de Documentos Financeiros

**Versão:** 1.0  
**Data:** 10 de Outubro de 2025  
**Autor:** Equipe de Produto  
**Status:** Draft para Revisão

---

## 1. Visão Geral

### 1.1 Contexto
Desenvolver um sistema de processamento inteligente de documentos financeiros (faturas de cartão de crédito, boletos e contratos de empréstimo) que permita aos usuários fazer upload de PDFs e extrair automaticamente informações estruturadas para gestão financeira pessoal.

### 1.2 Objetivo do Produto
Eliminar a necessidade de entrada manual de dados financeiros, reduzindo erros e economizando tempo dos usuários através de extração automatizada via AWS Textract combinada com parsers especializados.

### 1.3 Problema a Resolver
- Entrada manual de dados financeiros é demorada e propensa a erros
- Dificuldade em acompanhar parcelamentos distribuídos em múltiplas faturas
- Falta de visão consolidada de compromissos financeiros futuros
- Risco de perder vencimentos por desorganização de documentos

### 1.4 Público-Alvo
- Usuários que gerenciam múltiplos cartões de crédito
- Pessoas com controle financeiro ativo
- Usuários que recebem documentos financeiros digitais (PDF)

---

## 2. Objetivos e Métricas de Sucesso

### 2.1 Objetivos de Negócio
- **Primário:** Permitir upload e processamento de 3 tipos de documentos financeiros com 90%+ de acurácia
- **Secundário:** Reduzir tempo de entrada de dados em 80%
- **Terciário:** Aumentar retenção de usuários através de automação

### 2.2 KPIs (Key Performance Indicators)

| Métrica | Alvo | Método de Medição |
|---------|------|-------------------|
| Taxa de sucesso na extração | ≥ 90% | (Documentos processados com sucesso / Total uploads) × 100 |
| Acurácia de dados extraídos | ≥ 95% | Comparação com validação manual em amostra de 100 docs |
| Tempo médio de processamento | ≤ 5 segundos | Latência entre upload e resposta |
| Custo por documento | ≤ R$ 0,15 | (Custo AWS Textract + Computação) / Total documentos |
| Taxa de adoção da feature | ≥ 60% | Usuários que fazem ≥1 upload / Total usuários ativos |

### 2.3 Critérios de Sucesso
- ✅ Sistema processa PDFs de top 5 bancos brasileiros (Nubank, Itaú, Bradesco, Banco do Brasil, Santander)
- ✅ Extração automática de valores, datas e transações
- ✅ Detecção e registro de parcelamentos com atualização automática
- ✅ Interface de revisão/correção manual quando confiança < 90%

---

## 3. Requisitos Funcionais

### 3.1 Upload de Documentos

**RF-001: Upload de Arquivo**
- **Descrição:** Usuário deve poder fazer upload de arquivos PDF via drag-and-drop ou seleção
- **Regras de Negócio:**
  - Formatos aceitos: PDF apenas
  - Tamanho máximo: 10MB por arquivo
  - Upload múltiplo: até 5 arquivos simultâneos
  - Validação de formato antes do envio
- **Comportamento:**
  - Mostrar preview do PDF após upload
  - Indicador de progresso durante processamento
  - Permitir cancelamento durante upload

**RF-002: Detecção Automática de Tipo**
- **Descrição:** Sistema identifica automaticamente se é fatura de cartão, boleto ou contrato de empréstimo
- **Regras:**
  - Classificação baseada em análise de texto do Textract
  - Confiança mínima de 80% para classificação automática
  - Se < 80%, solicitar que usuário indique o tipo
- **Saída:** Label de tipo de documento + score de confiança

### 3.2 Processamento - Faturas de Cartão de Crédito

**RF-003: Extração de Dados de Fatura**
- **Dados Obrigatórios:**
  - Valor total da fatura (R$)
  - Data de vencimento
  - Limite de crédito total
  - Limite disponível
  - Instituição emissora
  - Últimos 4 dígitos do cartão
  
- **Dados Opcionais:**
  - Data de fechamento
  - Juros e encargos
  - Pagamento mínimo
  - IOF
  - Cashback/pontos acumulados

**RF-004: Extração de Transações**
- **Para cada transação:**
  - Data da compra
  - Descrição/estabelecimento
  - Valor (R$)
  - Categoria (se disponível)
  - Indicador de parcelamento (ex: 2/12)
  
- **Regras:**
  - Agrupar transações parceladas do mesmo item
  - Calcular valor total original do parcelamento
  - Identificar transações recorrentes (Netflix, Spotify, etc.)

**RF-005: Gestão de Parcelamentos**
- **Descrição:** Sistema rastreia compras parceladas ao longo dos meses
- **Comportamento:**
  - Detectar padrão "X/Y" onde X = parcela atual, Y = total parcelas
  - Criar registro de parcelamento com:
    - Valor da parcela
    - Número de parcelas restantes
    - Valor total original
    - Data de conclusão estimada
  - Atualizar automaticamente quando processar próxima fatura
  - Alertar se parcela esperada não aparecer

**RF-006: Atualização de Limite**
- **Descrição:** Manter histórico de limite de crédito e disponível
- **Comportamento:**
  - Registrar limite total e disponível a cada fatura
  - Calcular utilização de crédito (% usado)
  - Alertar se utilização > 80%
  - Gráfico de evolução de limite ao longo do tempo

### 3.3 Processamento - Boletos

**RF-007: Extração de Dados de Boleto**
- **Dados Obrigatórios:**
  - Linha digitável / código de barras
  - Valor (R$)
  - Data de vencimento
  - Beneficiário (quem recebe)
  - Pagador (se disponível)
  
- **Dados Opcionais:**
  - Juros e multa após vencimento
  - Desconto até data X
  - Instruções de pagamento
  - Número do documento

**RF-008: Validação de Linha Digitável**
- **Descrição:** Validar dígitos verificadores da linha digitável
- **Regras:**
  - Aplicar algoritmo de validação módulo 10 ou 11
  - Recusar boletos com linha inválida
  - Alertar usuário sobre inconsistências

**RF-009: Integração com Pagamento**
- **Descrição:** Permitir pagamento direto via PIX Copia e Cola
- **Comportamento:**
  - Gerar QR Code PIX do boleto
  - Botão "Copiar código de barras"
  - Status: Pendente → Pago → Vencido

### 3.4 Processamento - Empréstimos

**RF-010: Extração de Dados de Contrato**
- **Dados Obrigatórios:**
  - Valor principal
  - Taxa de juros (% a.m. e % a.a.)
  - Número de parcelas
  - Valor da parcela
  - Data de vencimento das parcelas
  - CET (Custo Efetivo Total)
  
- **Dados Opcionais:**
  - IOF
  - TAC (Taxa de Abertura de Crédito)
  - Seguros associados
  - Condições de antecipação

**RF-011: Simulação de Amortização**
- **Descrição:** Calcular e exibir tabela de amortização
- **Comportamento:**
  - Tabela com parcela, juros, amortização e saldo devedor
  - Calcular total de juros ao longo do período
  - Simular quitação antecipada

### 3.5 Revisão e Correção Manual

**RF-012: Interface de Revisão**
- **Descrição:** Tela para usuário revisar dados extraídos antes de salvar
- **Componentes:**
  - Preview do PDF lado a lado com formulário
  - Campos editáveis para todos os dados extraídos
  - Indicador visual de confiança por campo (verde > 95%, amarelo 80-95%, vermelho < 80%)
  - Opção "Confirmar tudo" ou "Revisar campos em amarelo/vermelho"

**RF-013: Machine Learning Feedback Loop**
- **Descrição:** Correções manuais alimentam melhoria do sistema
- **Comportamento:**
  - Salvar versão original e corrigida
  - Usar dados corrigidos para treinar regex patterns personalizados
  - Medir melhoria de acurácia ao longo do tempo

### 3.6 Armazenamento e Histórico

**RF-014: Repositório de Documentos**
- **Descrição:** Armazenar PDFs originais para auditoria e reprocessamento
- **Regras:**
  - Arquivos armazenados no S3 com criptografia
  - Retenção: 7 anos (requisito fiscal)
  - Organização: `/userId/year/month/documentType/`
  - Permitir download do PDF original

**RF-015: Histórico de Processamento**
- **Descrição:** Log de todas as operações de processamento
- **Dados Registrados:**
  - Timestamp de upload
  - Tempo de processamento
  - Confiança da extração
  - Campos corrigidos manualmente
  - Custo de processamento (AWS)

---

## 4. Requisitos Não-Funcionais

### 4.1 Performance

**RNF-001: Latência de Processamento**
- Processamento completo (upload + Textract + parsing): ≤ 10 segundos para 95% dos casos
- Timeout máximo: 30 segundos
- Feedback em tempo real: atualizar UI a cada 2 segundos durante processamento

**RNF-002: Throughput**
- Suportar 100 uploads simultâneos sem degradação
- Queue system para processar em batch durante alta demanda

**RNF-003: Disponibilidade**
- Uptime: 99.5% (permitir ~3.6 horas de downtime/mês)
- Fallback: se Textract falhar, usar pdf-parse com regex simples

### 4.2 Segurança

**RNF-004: Proteção de Dados Financeiros**
- PDFs armazenados com AES-256 encryption at rest
- TLS 1.3 para dados em trânsito
- Tokenização de dados sensíveis (números de cartão)
- Logs não devem conter informações PII

**RNF-005: Controle de Acesso**
- Usuário só acessa seus próprios documentos
- Autenticação obrigatória via JWT
- Rate limiting: 50 uploads por usuário por dia

**RNF-006: Compliance LGPD**
- Direito ao esquecimento: deletar PDFs e dados extraídos
- Consentimento explícito para processamento
- Relatório de dados processados disponível para usuário

### 4.3 Escalabilidade

**RNF-007: Arquitetura**
- Serviço de processamento stateless
- Fila assíncrona (SQS) para desacoplar upload e processamento
- Escala horizontal automática baseada em tamanho da fila

**RNF-008: Caching**
- Cache de parsers e patterns em Redis
- CDN para servir PDFs (CloudFront + S3)

### 4.4 Observabilidade

**RNF-009: Monitoramento**
- Metrics: taxa de sucesso, latência, custo por documento
- Logs estruturados (JSON) com correlation ID
- Alertas: taxa de erro > 10%, latência > 15s

**RNF-010: Rastreabilidade**
- Trace ID para seguir documento do upload até save no DB
- Dashboard com estatísticas de processamento
- Alertas de anomalias (ex: queda súbita na confiança)

### 4.5 Manutenibilidade

**RNF-011: Código**
- Cobertura de testes: ≥ 80%
- Documentação de APIs (OpenAPI/Swagger)
- Strategy pattern para parsers (fácil adicionar novos bancos)

**RNF-012: Operações**
- Feature flags para rollout gradual
- Rollback em < 5 minutos
- Ambiente de staging que replica produção

---

## 5. Arquitetura Técnica

### 5.1 Stack Tecnológico

**Frontend:**
- React 18+ com TypeScript
- Vite para build
- React Query para estado assíncrono
- Zustand para estado global
- TailwindCSS para UI

**Backend:**
- Fastify (Node.js) com TypeScript
- MongoDB 6.0+ (dados estruturados)
- AWS SDK v3 (Textract, S3, SQS)
- Redis (cache)

**Infraestrutura AWS:**
- S3: Armazenamento de PDFs
- Textract: Extração de texto/tabelas
- SQS: Fila de processamento
- Lambda: Workers de processamento (opcional)
- CloudWatch: Logs e métricas
- CloudFront: CDN

### 5.2 Diagrama de Arquitetura

```
┌─────────────┐
│   Browser   │
│  (React)    │
└──────┬──────┘
       │ HTTP/REST
       ▼
┌─────────────────────────────────────────────┐
│           API Gateway (Fastify)             │
│  ┌────────────┐  ┌─────────────────────┐   │
│  │  Auth      │  │  Document Service   │   │
│  │  Middleware│  │  - Upload           │   │
│  └────────────┘  │  - Validate         │   │
│                  │  - Process          │   │
│                  └──────┬──────────────┘   │
└─────────────────────────┼───────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
   ┌────────┐       ┌──────────┐     ┌──────────┐
   │   S3   │       │   SQS    │     │ MongoDB  │
   │ (PDFs) │       │ (Queue)  │     │ (Dados)  │
   └────────┘       └─────┬────┘     └──────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │  Processing Worker    │
              │  ┌─────────────────┐  │
              │  │ 1. Get from SQS │  │
              │  │ 2. Call Textract│  │
              │  │ 3. Parse data   │  │
              │  │ 4. Save to DB   │  │
              │  │ 5. Notify user  │  │
              │  └─────────────────┘  │
              └───────────────────────┘
                          │
                          ▼
                  ┌───────────────┐
                  │  AWS Textract │
                  │  - OCR        │
                  │  - Tables     │
                  │  - Forms      │
                  └───────────────┘
```

### 5.3 Fluxo de Processamento Detalhado

**Fase 1: Upload (Síncrono)**
1. Usuário seleciona PDF no frontend
2. Frontend valida formato e tamanho
3. Upload multipart para `/api/documents/upload`
4. API salva no S3 com key: `{userId}/{timestamp}_{filename}.pdf`
5. Cria registro no MongoDB com status: `pending`
6. Publica mensagem no SQS com: `{documentId, s3Key, userId}`
7. Retorna para usuário: `{documentId, status: 'processing'}`

**Fase 2: Processamento (Assíncrono)**
8. Worker consome mensagem do SQS
9. Baixa PDF do S3
10. Chama AWS Textract `analyzeDocument` com features: [TABLES, FORMS]
11. Aguarda resposta do Textract (2-5 segundos)
12. Parser apropriado processa resultado do Textract
13. Validador verifica integridade dos dados
14. Salva dados extraídos no MongoDB
15. Atualiza status para `processed` ou `review_needed`
16. Emite evento WebSocket para frontend (opcional)

**Fase 3: Revisão (Se necessário)**
17. Usuário recebe notificação para revisar
18. Interface mostra PDF + formulário com dados extraídos
19. Usuário corrige campos com baixa confiança
20. POST `/api/documents/{id}/confirm` salva versão final
21. Sistema registra correções para ML feedback

### 5.4 Integração AWS Textract

**API Utilizada:** `analyzeDocument` (síncrono, para docs < 10MB)

**Request:**
```typescript
const textractParams = {
  Document: {
    S3Object: {
      Bucket: 'finance-app-documents',
      Name: s3Key
    }
  },
  FeatureTypes: ['TABLES', 'FORMS'],
  QueriesConfig: {
    Queries: [
      { Text: 'Qual o valor total da fatura?', Alias: 'total_amount' },
      { Text: 'Qual a data de vencimento?', Alias: 'due_date' },
      { Text: 'Qual o limite disponível?', Alias: 'available_limit' }
    ]
  }
};
```

**Response Processing:**
- Extrai blocos de texto (LINES, WORDS)
- Processa tabelas (CELL, TABLE)
- Extrai pares chave-valor (KEY_VALUE_SET)
- Usa respostas de Queries como baseline

**Estratégia de Parsing:**
1. **Textract Queries:** Para campos principais (valor, data, limite)
2. **Table Extraction:** Para lista de transações
3. **Regex + NLP:** Para parcelamentos e dados específicos
4. **Confidence Scoring:** Média ponderada das confianças do Textract

### 5.5 Estratégia de Parsers

**Architecture Pattern:** Strategy + Factory

```
ParserFactory
├── CreditCardParser
│   ├── NubankParser (regex customizado)
│   ├── ItauParser
│   ├── BradescoParser
│   └── GenericCreditCardParser (fallback)
│
├── BoletoParser
│   └── GenericBoletoParser
│
└── LoanParser
    └── GenericLoanParser
```

**Seleção de Parser:**
1. Detecta instituição financeira via regex em texto
2. Se banco conhecido → Parser específico
3. Se desconhecido → Parser genérico com maior tolerância
4. Se falhar → Marca para revisão manual

### 5.6 Schema MongoDB

**Collection: `financial_documents`**
```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  type: 'credit_card' | 'boleto' | 'loan',
  status: 'pending' | 'processing' | 'processed' | 'review_needed' | 'failed',
  
  // Metadados do arquivo
  file: {
    s3Key: string,
    fileName: string,
    fileSize: number,
    mimeType: string,
    uploadedAt: Date
  },
  
  // Dados extraídos (varia por tipo)
  data: {
    // Para credit_card:
    institution?: string,
    cardLastDigits?: string,
    totalAmount?: number,
    dueDate?: Date,
    closingDate?: Date,
    creditLimit?: number,
    availableLimit?: number,
    minimumPayment?: number,
    
    transactions?: [{
      date: Date,
      description: string,
      amount: number,
      category?: string,
      isInstallment: boolean,
      installmentInfo?: {
        current: number,
        total: number,
        originalAmount: number
      }
    }],
    
    // Para boleto:
    barcode?: string,
    recipient?: string,
    
    // Para loan:
    principalAmount?: number,
    interestRate?: number,
    numberOfInstallments?: number,
    installmentAmount?: number
  },
  
  // Processamento
  processing: {
    textractJobId?: string,
    confidence: number, // 0-100
    processingTimeMs: number,
    costUsd: number,
    textractResponse?: object, // raw response para debug
    errors?: string[]
  },
  
  // Auditoria
  corrections?: [{
    field: string,
    originalValue: any,
    correctedValue: any,
    correctedAt: Date,
    correctedBy: ObjectId
  }],
  
  createdAt: Date,
  updatedAt: Date
}
```

**Collection: `installment_tracking`**
```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  description: string,
  currentInstallment: number,
  totalInstallments: number,
  installmentAmount: number,
  totalAmount: number,
  cardLastDigits: string,
  
  schedule: [{
    installmentNumber: number,
    expectedDate: Date,
    actualDate?: Date,
    documentId?: ObjectId, // ref a fatura onde apareceu
    status: 'pending' | 'confirmed' | 'missing'
  }],
  
  createdAt: Date,
  completedAt?: Date
}
```

---

## 6. Fluxos de Usuário

### 6.1 Fluxo Principal: Upload de Fatura

```
1. Usuário acessa "Documentos" → "Novo Upload"
2. Seleciona arquivo PDF ou arrasta para área de drop
3. Sistema valida arquivo (formato, tamanho)
4. Mostra preview do PDF + botão "Processar"
5. [Opcional] Usuário indica tipo de documento se não detectado
6. Clica "Processar"
7. Mostra loading com progresso:
   - "Enviando arquivo..." (0-30%)
   - "Extraindo texto..." (30-70%)
   - "Analisando dados..." (70-90%)
   - "Finalizando..." (90-100%)
8. Sistema redireciona para tela de revisão
9. Usuário revisa dados extraídos:
   - Campos em verde: alta confiança ✓
   - Campos em amarelo: revisar ⚠
   - Campos em vermelho: erro ✗
10. Corrige campos necessários
11. Clica "Confirmar e Salvar"
12. Sistema salva e redireciona para dashboard atualizado
13. Mostra notificação de sucesso
```

### 6.2 Fluxo Alternativo: Baixa Confiança

```
7.5. Após processamento, sistema detecta confiança < 80%
8. Redireciona para tela de revisão com banner:
    "⚠ Alguns dados precisam de revisão manual"
9. Campos com baixa confiança destacados em amarelo/vermelho
10. Usuário DEVE revisar campos marcados antes de salvar
11. Botão "Confirmar" só habilitado após revisar campos obrigatórios
```

### 6.3 Fluxo: Acompanhamento de Parcelamentos

```
1. Sistema detecta parcelamento na fatura (ex: "3/12")
2. Verifica se já existe registro desse parcelamento
3. Se novo:
   - Cria registro em `installment_tracking`
   - Gera schedule para próximos meses
   - Adiciona ao dashboard na seção "Parcelamentos Ativos"
4. Se existente:
   - Marca parcela atual como "confirmada"
   - Atualiza próxima parcela esperada
5. Na próxima fatura:
   - Sistema busca parcelamentos esperados
   - Compara com transações detectadas
   - Se falta parcela → alerta: "Parcela 4/12 não encontrada"
6. Dashboard mostra:
   - Total em parcelamentos: R$ 2.450,00
   - Comprometimento próximo mês: R$ 680,00
   - Gráfico de amortização ao longo dos meses
```

---

## 7. Considerações de Custo AWS Textract

### 7.1 Pricing (Região us-east-1, Out/2025)

| Serviço | Custo | Cálculo |
|---------|-------|---------|
| Textract - analyzeDocument | $1.50 / 1000 páginas | Maioria das faturas = 1-2 páginas |
| Textract - Queries | $1.00 / 1000 queries | 3 queries por documento |
| S3 Storage (Standard) | $0.023 / GB/mês | ~0.5MB por PDF |
| S3 Requests (PUT) | $0.005 / 1000 | Upload de PDFs |
| Data Transfer | $0.09 / GB | S3 → Textract (mesma região = free) |

### 7.2 Cenário de Custo

**Assumindo 1.000 usuários ativos:**
- Média: 4 documentos/mês por usuário
- Total: 4.000 documentos/mês
- Média: 1.5 páginas/documento = 6.000 páginas/mês

**Custos Mensais:**
- Textract analyzeDocument: (6.000 / 1000) × $1.50 = **$9.00**
- Textract Queries: (12.000 / 1000) × $1.00 = **$12.00** (3 queries × 4k docs)
- S3 Storage: 2 GB × $0.023 = **$0.05**
- S3 Requests: (4.000 / 1000) × $0.005 = **$0.02**

**Total: ~$21/mês = $0.0052 por documento**

**Em Reais (1 USD = 5.00 BRL):**
- **R$ 105/mês** para 4.000 documentos
- **R$ 0.026 por documento** ≈ **R$ 0,03 por documento**

### 7.3 Otimizações de Custo

1. **Cache de resultados:** Se usuário reprocessar mesmo arquivo, usar cache
2. **Batch processing:** Processar em lote durante off-peak
3. **Smart routing:** 
   - PDFs bem formatados → pdf-parse (grátis)
   - PDFs escaneados/complexos → Textract
4. **Queries seletivos:** Usar queries apenas quando regex falhar
5. **Fallback strategy:** Começar com extração grátis, escalar para Textract se necessário

### 7.4 Break-even Analysis

**Custo manual:**
- Tempo para digitar 1 fatura: ~5 minutos
- Valor da hora do usuário: R$ 50/hora
- Custo manual por fatura: R$ 4.17

**Custo automatizado:**
- R$ 0.03 por documento

**Economia: R$ 4.14 por documento (99.3% de redução)**

---

## 8. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Textract baixa acurácia para alguns bancos | Alta | Alto | Parser híbrido: Textract + regex customizado. Feedback loop para melhorias |
| Custo Textract mais alto que esperado | Média | Médio | Implementar fallback para pdf-parse. Rate limiting. Budget alerts AWS |
| Variação de formatos entre faturas do mesmo banco | Alta | Médio | Múltiplos patterns por banco. Logs para detectar novos formatos |
| LGPD: processamento de dados sensíveis | Baixa | Crítico | Criptografia, consentimento explícito, DPO approval. Audit trail |
| Latência alta do Textract (>10s) | Média | Médio | Processamento assíncrono + notificações. SQS para fila |
| S3 outage afeta acesso a PDFs | Baixa | Alto | Redundância multi-AZ. Cache de documentos recentes |
| Usuário upload doc errado (ex: RG) | Média | Baixo | Validação de conteúdo pré-Textract. Feedback claro na UI |
| Parcelamentos não detectados corretamente | Alta | Médio | Múltiplos patterns de regex. Revisão manual obrigatória |

---

## 9. Roadmap de Implementação

### 9.1 Fase 1 - MVP (8 semanas)

**Semanas 1-2: Infraestrutura Base**
- Setup AWS (S3, Textract, SQS)
- Backend: endpoint de upload + integração S3
- MongoDB schema + migrations
- Autenticação e autorização

**Semanas 3-4: Processamento Core**
- Integração AWS Textract
- Parser genérico para faturas de cartão
- Extração de: valor total, vencimento, limite
- Worker assíncrono com SQS

**Semanas 5-6: Frontend Básico**
- Upload de arquivo (drag-and-drop)
- Tela de revisão de dados
- Dashboard com documentos processados
- Feedback de progresso

**Semanas 7-8: Testes e Ajustes**
- Testes com faturas reais (top 5 bancos)
- Ajuste de parsers e regex
- Correção de bugs
- Deploy em staging

**Entregáveis MVP:**
- ✅ Upload de PDFs de fatura
- ✅ Extração automática de campos principais
- ✅ Interface de revisão manual
- ✅ Dashboard básico
- ✅ Suporte a 2 bancos (Nubank + Itaú)

### 9.2 Fase 2 - Funcionalidades Avançadas (6 semanas)

**Semanas 9-10: Parcelamentos**
- Detecção automática de parcelamentos
- Collection `installment_tracking`
- Dashboard de parcelamentos ativos
- Alertas de parcelas faltantes

**Semanas 11-12: Boletos e Empréstimos**
- Parser para boletos
- Validação de linha digitável
- Parser para contratos de empréstimo
- Tabela de amortização

**Semanas 13-14: Melhorias de UX**
- Upload múltiplo (batch)
- Histórico de processamento
- Notificações em tempo real (WebSocket)
- Busca e filtros de documentos

### 9.3 Fase 3 - Otimizações (4 semanas)

**Semanas 15-16: Performance**
- Cache de patterns em Redis
- Otimização de custos Textract
- Processamento paralelo
- CDN para PDFs

**Semanas 17-18: ML e Inteligência**
- Feedback loop de correções manuais
- Categorização automática de transações
- Predição de gastos futuros
- Anomalias em transações

### 9.4 Fase 4 - Integrações (Futuro)

- Open Banking (elimina necessidade de PDFs)
- OCR offline (Tesseract.js) para emergências
- Export para Excel/CSV
- API pública para integrações

---

## 10. Critérios de Aceitação

### 10.1 MVP

- [ ] Usuário consegue fazer upload de PDF de fatura
- [ ] Sistema extrai valor total com 90%+ acurácia
- [ ] Sistema extrai data de vencimento com 95%+ acurácia
- [ ] Interface mostra todos os campos para revisão
- [ ] Dados salvos corretamente no MongoDB
- [ ] PDF original acessível para download
- [ ] Tempo de processamento < 10 segundos
- [ ] Suporte a top 2 bancos brasileiros

### 10.2 Fase 2

- [ ] Parcelamentos detectados e rastreados ao longo dos meses
- [ ] Boletos processados com linha digitável válida
- [ ] Dashboard mostra comprometimento financeiro futuro
- [ ] Upload de múltiplos arquivos simultaneamente
- [ ] Suporte a top 5 bancos brasileiros

### 10.3 Qualidade

- [ ] Cobertura de testes automatizados > 80%
- [ ] Documentação técnica completa (APIs, arquitetura)
- [ ] Logs estruturados para debugging
- [ ] Monitoramento com alertas configurados
- [ ] LGPD compliance verificado por DPO

---

## 11. Dependências e Pré-requisitos

### 11.1 Técnicas

- [ ] Conta AWS com billing habilitado
- [ ] Permissões para Textract, S3, SQS, CloudWatch
- [ ] MongoDB 6.0+ instalado ou Atlas configurado
- [ ] Node.js 18+ e npm/yarn
- [ ] Ambiente de staging replicando produção

### 11.2 Negócio

- [ ] Aprovação de orçamento para AWS (~R$ 200/mês inicial)
- [ ] Revisão jurídica: termos de uso e política de privacidade
- [ ] DPO aprova processamento de dados financeiros
- [ ] Design System ou guia de UI disponível

### 11.3 Equipe

- [ ] 1 Backend Engineer (Fastify + AWS)
- [ ] 1 Frontend Engineer (React + TypeScript)
- [ ] 0.5 DevOps (infraestrutura AWS)
- [ ] 0.3 QA (testes com dados reais)

---

## 12. Métricas de Acompanhamento

### 12.1 Durante Desenvolvimento

| Métrica | Ferramenta | Frequência |
|---------|-----------|------------|
| Velocity (story points) | Jira | Semanal |
| Code coverage | Jest + SonarQube | A cada PR |
| Bugs abertos | Jira | Diário |
| Deployment frequency | CI/CD logs | Semanal |

### 12.2 Pós-Lançamento

| Métrica | Ferramenta | Frequência |
|---------|-----------|------------|
| Taxa de sucesso de upload | CloudWatch | Diário |
| Acurácia de extração | Dashboard interno | Semanal |
| Tempo médio de processamento | CloudWatch | Tempo real |
| Custo por documento | AWS Cost Explorer | Semanal |
| NPS da feature | Survey in-app | Mensal |
| Tickets de suporte relacionados | Zendesk | Diário |

---

## 13. Perguntas em Aberto

1. **Retenção de PDFs:** Quanto tempo manter PDFs no S3? 7 anos (fiscal) ou menos?
2. **Limites por usuário:** Quantos uploads por mês no plano gratuito?
3. **Notificações:** Email, push, ou apenas in-app quando processamento concluir?
4. **Categorização:** Vamos categorizar transações automaticamente (alimentação, transporte, etc.)?
5. **Integração bancária:** Open Banking é prioritário ou começamos só com PDFs?
6. **Multi-tenant:** Suporte para empresas (múltiplos usuários, mesmo workspace)?
7. **Monetização:** Feature será premium ou disponível para todos?

---

## 14. Referências e Documentação

### 14.1 AWS Textract
- [Documentação Oficial](https://docs.aws.amazon.com/textract/)
- [Pricing Calculator](https://aws.amazon.com/textract/pricing/)
- [Best Practices](https://docs.aws.amazon.com/textract/latest/dg/best-practices.html)
- [Queries Feature](https://docs.aws.amazon.com/textract/latest/dg/queryresponse.html)

### 14.2 Compliance
- [LGPD - Lei Geral de Proteção de Dados](http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- [BACEN - Open Banking Brasil](https://www.bcb.gov.br/estabilidadefinanceira/openbanking)

### 14.3 Ferramentas Alternativas
- Google Document AI
- Azure Form Recognizer
- Tesseract.js (OCR open source)

---

## Aprovações

| Stakeholder | Role | Status | Data |
|-------------|------|--------|------|
| [Nome] | Product Owner | ⏳ Pendente | - |
| [Nome] | Tech Lead | ⏳ Pendente | - |
| [Nome] | DPO / Legal | ⏳ Pendente | - |
| [Nome] | CTO | ⏳ Pendente | - |

---

**Histórico de Versões:**

| Versão | Data | Autor | Alterações |
|--------|------|-------|------------|
| 1.0 | 10/10/2025 | Equipe de Produto | Versão inicial |

---

## Próximos Passos

1. ✅ Revisão do PRD com stakeholders
2. ⏳ Aprovações (Product, Tech, Legal)
3. ⏳ Refinamento técnico com time de engenharia
4. ⏳ Criação de épicos e stories no Jira
5. ⏳ Kickoff meeting com squad
6. ⏳ Sprint Planning - Fase 1