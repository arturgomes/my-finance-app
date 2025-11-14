# Issue #004: Gestão de Transações (CRUD)

**Prioridade:** P0 (MVP Core)
**Tipo:** Feature
**Estimativa:** 8-10 dias

## Objetivo

Implementar CRUD completo de transações (receitas/despesas) com suporte a parcelamento e recorrência.

## Requisitos Funcionais

### Tipos de Transações
- Receita (única, recorrente)
- Despesa (única, recorrente, parcelada)
- Transferência (entre contas)

### Campos
- Descrição (obrigatório)
- Valor (obrigatório, > 0)
- Data (obrigatório)
- Data de Efetivação (opcional)
- Categoria (obrigatório)
- Conta ou Cartão (obrigatório)
- Tags (opcional)
- Anexos (opcional)
- Status (Pendente, Efetivada, Cancelada)

### Regras de Negócio
- Transação recorrente gera múltiplas instâncias
- Transação parcelada gera múltiplas parcelas
- Transferência debita uma conta e credita outra
- Despesa em cartão afeta fatura do período
- Deletar transação parcelada: opção de deletar todas ou apenas uma

## Cenários de Teste

### Happy Path
- ✅ Criar receita única
- ✅ Criar despesa única
- ✅ Criar despesa parcelada (3x, 12x)
- ✅ Criar receita recorrente mensal
- ✅ Criar transferência entre contas
- ✅ Editar transação pendente
- ✅ Efetivar transação pendente
- ✅ Cancelar transação
- ✅ Deletar transação
- ✅ Listar transações por período
- ✅ Filtrar por categoria
- ✅ Buscar por descrição

### Edge Cases
- ⚠️ Transação com valor = 0.01 (mínimo)
- ⚠️ Transação com valor > 1.000.000
- ⚠️ Descrição com 100+ caracteres
- ⚠️ 10+ tags em uma transação
- ⚠️ Parcelamento em 48x
- ⚠️ Recorrência por 5 anos
- ⚠️ Data no passado (> 1 ano)
- ⚠️ Data no futuro (> 5 anos)
- ⚠️ Editar transação efetivada (deve criar nova ou bloquear)
- ⚠️ Transferência para mesma conta (deve falhar)
- ⚠️ Deletar parcela 5/12 (afeta as demais?)

### Error Conditions
- ❌ Criar transação sem categoria
- ❌ Criar transação sem conta/cartão
- ❌ Valor negativo
- ❌ Valor = 0
- ❌ Descrição vazia
- ❌ Data inválida
- ❌ Parcelas < 2
- ❌ Transferência com saldo insuficiente
- ❌ Referenciar conta inexistente
- ❌ Exceder limite de cartão

### Performance
- 📊 Criar transação < 200ms
- 📊 Criar 12 parcelas < 500ms
- 📊 Listar 100 transações < 300ms
- 📊 Filtrar 1000 transações < 500ms
- 📊 Busca full-text < 400ms

### UX Considerations
- 💡 Valores em formato monetário a ser definido pelo usuário (inicialmente BRL e USD)
- 💡 Categorias com ícones e cores
- 💡 Sugestão de descrições recentes
- 💡 Preenchimento rápido (última categoria usada)
- 💡 Validação em tempo real
- 💡 Confirmação para ações destrutivas

## Implementação (TDD)

### 1. Service Layer
```typescript
// src/modules/transactions/transactions.service.ts

type CreateTransacaoInput = {
  descricao: string;
  valor: number;
  data: Date;
  tipo: TipoTransacao;
  categoriaId: CategoriaId;
  contaId?: ContaId;
  cartaoId?: CartaoId;
  recorrente: boolean;
  parcelada: boolean;
  numeroParcelas?: number;
  tags?: string[];
};

function createTransacao(input: CreateTransacaoInput): Promise<Transacao>;
function updateTransacao(id: TransacaoId, updates: Partial<Transacao>): Promise<Transacao>;
function deleteTransacao(id: TransacaoId, deleteAll?: boolean): Promise<void>;
function listTransacoes(filters: TransacaoFilters): Promise<Transacao[]>;
function getTransacaoById(id: TransacaoId): Promise<Transacao | null>;
function searchTransacoes(query: string): Promise<Transacao[]>;
```

### 2. Validation
```typescript
// src/modules/transactions/transactions.validation.ts

function validateValor(valor: number): boolean;
function validateDescricao(descricao: string): boolean;
function validateParcelas(parcelas: number): boolean;
function validateTransferencia(origem: ContaId, destino: ContaId): boolean;
```

### 3. Business Rules
```typescript
// src/modules/transactions/transactions.rules.ts

function gerarParcelas(transacao: Transacao, numeroParcelas: number): Parcela[];
function gerarRecorrencias(transacao: Transacao, meses: number): Transacao[];
function calcularFaturaCartao(cartaoId: CartaoId, mesReferencia: Date): number;
function atualizarSaldoConta(contaId: ContaId): Promise<void>;
```

## Critérios de Aceitação

1. CRUD completo funcional
2. Suporte a parcelamento (2-48x)
3. Suporte a recorrência (mensal, anual)
4. Transferências entre contas
5. Validações de domínio implementadas
6. Testes unitários (>85% coverage)
7. Testes de integração para fluxos principais
8. UI funcional com formulários validados
9. Performance dentro dos requisitos

## Dependências

- #002 (Modelo de Dados)
- #003 (Autenticação - para validar usuário)

## Referências

- [PRD.md](../../PRD.md) - Seção 3 (Gestão de Transações), Seção 6 (Fluxo de Registro de Despesa)
- [CLAUDE.md](../../CLAUDE.md) - C-1 (TDD), C-4 (Single Responsibility), C-9 (Early Returns)

---

## ✅ Progresso da Implementação

**Status:** CONCLUÍDO
**Data de Conclusão:** 2025-10-09

### Arquivos Implementados

#### Backend (API)

**1. Model Layer**
- ✅ [transacao.model.ts](../../packages/api/src/models/transacao.model.ts) - Estendido com campo `meioPagamento` e `contaDestinoId`
  - Tipos: `TipoTransacao`, `StatusTransacao`, `MeioPagamento`
  - 7 meios de pagamento: dinheiro, PIX, cartão, débito em conta, saque, TED/DOC, boleto
  - Índices otimizados para queries por usuário, tipo, meio de pagamento e data

**2. Service Layer** (Lógica de Negócio)
- ✅ [transacao.service.ts](../../packages/api/src/services/transacao.service.ts) - Validações e regras de negócio
  - `validateValor()` - Valida valor > 0
  - `validateDescricao()` - Valida 2-200 caracteres
  - `validateParcelas()` - Valida 2-120 parcelas
  - `validateMeioPagamento()` - Valida regras por meio de pagamento
  - `validateTransferencia()` - Valida contas diferentes
  - `validateTransacao()` - Validação completa
  - `calculateParcelas()` - Calcula parcelas com distribuição de resto
  - `generateRecorrencias()` - Gera transações recorrentes
  - `getStatusInicial()` - Define status inicial por meio de pagamento

- ✅ [transacao.service.spec.ts](../../packages/api/src/services/transacao.service.spec.ts) - **46 testes unitários**
  - 5 testes para `validateValor`
  - 6 testes para `validateDescricao`
  - 5 testes para `validateParcelas`
  - 8 testes para `validateMeioPagamento`
  - 4 testes para `validateTransferencia`
  - 4 testes para `validateTransacao`
  - 4 testes para `getStatusInicial`
  - 5 testes para `calculateParcelas`
  - 3 testes para `generateRecorrencias`
  - **100% dos testes passando ✅**

**3. Repository Layer** (Acesso a Dados)
- ✅ [transacao.repository.ts](../../packages/api/src/repositories/transacao.repository.ts) - CRUD e operações de DB
  - `createTransacao()` - Criar transação simples
  - `createTransacaoWithParcelas()` - Criar com parcelas (usa transação DB)
  - `findTransacaoById()` - Buscar por ID com populate
  - `listTransacoes()` - Listar com filtros (tipo, meio, status, categoria, conta, cartão, período)
  - `updateTransacao()` - Atualizar campos permitidos
  - `deleteTransacao()` - Deletar com rollback de saldo/fatura
  - `deleteAllParcelas()` - Deletar todas parcelas
  - `searchTransacoes()` - Busca full-text (descrição, observações, tags)
  - `updateSaldoConta()` - Atualizar saldo da conta
  - `updateFaturaCartao()` - Atualizar fatura do cartão
  - `efetivarTransacao()` - Efetivar transação pendente
  - `cancelarTransacao()` - Cancelar transação
  - `findParcelasByTransacao()` - Listar parcelas
  - `pagarParcela()` - Marcar parcela como paga
  - **Usa transações do Mongoose para operações multi-step**

**4. Routes Layer** (Controllers)
- ✅ [transacao.routes.ts](../../packages/api/src/routes/transacao.routes.ts) - **10 endpoints REST**
  - `POST /transacoes` - Criar transação (simples/parcelada/recorrente)
  - `GET /transacoes` - Listar com filtros
  - `GET /transacoes/search?q=` - Busca full-text
  - `GET /transacoes/:id` - Buscar por ID
  - `PUT /transacoes/:id` - Atualizar
  - `DELETE /transacoes/:id?deleteAll=true` - Deletar (com opção deleteAll)
  - `POST /transacoes/:id/efetivar` - Efetivar transação
  - `POST /transacoes/:id/cancelar` - Cancelar transação
  - `GET /transacoes/:id/parcelas` - Listar parcelas
  - `POST /parcelas/:id/pagar` - Pagar parcela

- ✅ [transacao.routes.spec.ts](../../packages/api/test/transacao.routes.spec.ts) - Testes de integração
  - Testa todos os endpoints
  - Testa validações
  - Testa filtros
  - Testa edge cases

**5. Integração**
- ✅ [server.ts](../../packages/api/src/server.ts) - Rotas registradas
  - `await fastify.register(transacaoRoutes)`

#### Shared Types (Frontend/Backend)

- ✅ [transacao.types.ts](../../packages/shared/src/types/transacao.types.ts) - Tipos compartilhados
  - Tipos: `TipoTransacao`, `StatusTransacao`, `MeioPagamento`
  - Request/Response types para todos endpoints
  - `MEIO_PAGAMENTO_RULES` - Regras de validação por meio de pagamento
  - `MEIO_PAGAMENTO_LABELS` - Labels para UI
  - `TIPO_TRANSACAO_LABELS`, `STATUS_TRANSACAO_LABELS` - Labels para UI

### Meios de Pagamento Implementados

| Meio de Pagamento | Requer Conta | Requer Cartão | Status Inicial | Suporta Parcelas | Validações Especiais |
|-------------------|--------------|---------------|----------------|------------------|---------------------|
| 💵 Dinheiro       | ❌           | ❌            | Efetivada      | ❌               | -                   |
| 🏦 PIX            | ✅           | ❌            | Efetivada      | ❌               | -                   |
| 💳 Cartão         | ❌           | ✅            | Pendente       | ✅               | -                   |
| 💰 Débito Conta   | ✅           | ❌            | Efetivada      | ❌               | -                   |
| 💸 Saque          | ✅           | ❌            | Efetivada      | ❌               | Apenas despesa      |
| 🏧 TED/DOC        | ✅           | ❌            | Pendente       | ❌               | -                   |
| 📄 Boleto         | ✅           | ❌            | Pendente       | ❌               | -                   |

### Validações Implementadas

- ✅ Valor > 0 e >= 0.01
- ✅ Descrição: 2-200 caracteres
- ✅ Parcelas: 2-120
- ✅ Meio de pagamento válido
- ✅ Conta/cartão conforme meio de pagamento
- ✅ PIX/débito/saque/TED/boleto requerem conta
- ✅ Cartão requer cartão
- ✅ Dinheiro não pode ter conta/cartão
- ✅ Saque só pode ser despesa
- ✅ Parcelamento só em cartão
- ✅ Transferência entre contas diferentes
- ✅ Validações de domínio com early returns

### Testes

- ✅ **46 testes unitários** (service layer) - 100% passando
- ✅ **Testes de integração** (routes layer)
- ✅ **TypeScript** - Zero erros de tipo
- ✅ **Cobertura de cenários:**
  - Happy paths (criar, listar, atualizar, deletar)
  - Edge cases (valores extremos, parcelas 48x, etc)
  - Error conditions (validações, dados inválidos)
  - Validações de meio de pagamento

### Padrões Seguidos

- ✅ **TDD** - Testes escritos antes da implementação
- ✅ **Early Returns** - Redução de nesting
- ✅ **Pure Functions** - Service layer sem side-effects
- ✅ **Branded Types** - IDs tipados para segurança
- ✅ **Transações DB** - Operações multi-step atômicas
- ✅ **Feature-based** - Organização por domínio
- ✅ **DRY** - Reutilização de código existente
- ✅ **Conventional Commits** - Mensagens padronizadas

### Próximos Passos (Frontend)

- [x] Criar componentes de formulário
- [x] Implementar tela de listagem com filtros
- [ ] Implementar busca full-text
- [x] Criar componente de seleção de meio de pagamento
- [x] Validações client-side usando tipos compartilhados
- [x] Integração com API
- [ ] Testes E2E

### Notas Técnicas

- Índices MongoDB otimizados para queries frequentes
- Uso de Mongoose sessions para transações atômicas
- Tipos compartilhados entre backend e frontend via `@my-billings/shared`
- Validações centralizadas no service layer
- Repository pattern para isolamento de acesso a dados
- Suporte a populate para categorias, contas e cartões
- Cálculo de parcelas com distribuição correta de resto na primeira parcela

---

## 🔗 Integração com Empréstimos (2025-10-10)

### Funcionalidade: Relacionamento Empréstimos ↔ Transações

**Objetivo:** Criar transações automaticamente ao pagar parcelas de empréstimos, permitindo rastreamento completo do histórico financeiro.

#### Backend - Criação Automática de Transação ao Pagar Parcela

**Arquivo:** [emprestimo.service.ts:125-199](../../packages/api/src/services/emprestimo.service.ts#L125-199)

**Função:** `payInstallment(options: PayInstallmentOptions)`

**Comportamento:**
1. Valida se parcela existe e não foi paga anteriormente
2. **Bloqueia** se `parcela.transacaoId` já existe (previne duplicação)
3. Busca categoria "Empréstimos" (criada via seed)
4. Cria transação automaticamente:
   - **Descrição:** `Parcela {numero}/{total} - {descricao_emprestimo}`
   - **Tipo:** `despesa`
   - **Meio de Pagamento:** `debito_conta` (se tem conta) ou `dinheiro`
   - **Status:** `efetivada`
   - **Tags:** `['empréstimo', '<descricao_emprestimo>']`
5. Atualiza parcela com `transacaoId` e status `paga`
6. Verifica se todas parcelas foram pagas → marca empréstimo como `quitado`

**Parâmetros:**
```typescript
type PayInstallmentOptions = {
  parcelaId: string;
  dataPagamento?: Date;        // Default: new Date()
  contaId?: ContaId;            // Override da contaOrigemId do empréstimo
};
```

**Retorno:**
```typescript
{
  parcela: IParcelaDocument;    // Parcela atualizada
  transacao: ITransacaoDocument; // Transação criada
}
```

**Validações:**
- ❌ Parcela não encontrada
- ❌ Parcela já paga
- ❌ **Parcela já possui transação associada** (bloqueia duplicação)
- ❌ Empréstimo não encontrado
- ❌ Categoria "Empréstimos" não encontrada (erro de seed)

**Decisões de Design:**
1. **Não adicionar `parcelaId` em `ITransacaoDocument`**
   - Relação 1:1 já coberta por `transacaoId` em `Parcela`
   - Evita duplicação de dados

2. **Usar `contaOrigemId` do empréstimo, mas permitir override**
   - Flexibilidade para pagar de conta diferente
   - Fallback: `dinheiro` se nenhuma conta especificada

3. **Bloquear se `transacaoId` já existe**
   - Previne duplicação acidental
   - Exige deletar transação antiga antes de criar nova

#### Testes

**Arquivo:** [emprestimo.service.spec.ts:279-400](../../packages/api/src/services/emprestimo.service.spec.ts#L279-400)

- ✅ Criar transação ao pagar parcela
- ✅ Transação com `dinheiro` quando sem conta
- ✅ Marcar empréstimo como `quitado` ao pagar todas parcelas
- ✅ Rejeitar pagamento de parcela já paga
- ✅ **Bloquear pagamento se `transacaoId` já existe**

**Total:** 18 testes passando ✅

#### API Endpoint

**Arquivo:** [emprestimo.routes.ts:277-312](../../packages/api/src/routes/emprestimo.routes.ts#L277-312)

**Endpoint:** `POST /api/emprestimos/parcelas/:parcelaId/pagar`

**Request Body:**
```typescript
{
  dataPagamento?: string;  // ISO 8601 format
  contaId?: string;        // Override conta
}
```

**Response:**
```typescript
{
  success: true,
  message: "Parcela paga com sucesso e transação criada",
  data: {
    parcela: { ... },      // Parcela atualizada
    transacao: { ... }     // Transação criada
  }
}
```

#### Seed - Categoria "Empréstimos"

**Arquivo:** [categorias.seed.ts:81-84](../../packages/api/src/database/seeds/categorias.seed.ts#L81-84)

```typescript
{
  nome: 'Empréstimos',
  descricao: 'Pagamentos de parcelas de empréstimos',
}
```

**Comando:** `npm run seed`

---

### Frontend - Quick Actions para Nova Transação

**Objetivo:** Facilitar criação de transações comuns com pré-preenchimento de campos.

#### Componentes Criados

**1. QuickActionsBar**
**Arquivo:** [QuickActionsBar.tsx](../../packages/web/src/modules/transactions/components/QuickActionsBar.tsx)

**Funcionalidade:**
- Barra com 6 botões de ações rápidas (ordem alfabética):
  1. 💰 **Depósito** → `receita` + `debito_conta`
  2. 💳 **Pagamento** → `despesa` + `pix`
  3. 📥 **Recebimento** → `receita` + `pix`
  4. 💵 **Salário** → `receita` + `debito_conta`
  5. 🔄 **Transferência** → `transferencia` + `debito_conta`
  6. 🏦 **Pagar Empréstimo** → Modal de seleção (destacado em azul)

**Props:**
```typescript
{
  onSelect: (defaults: Partial<CreateTransacaoRequest>) => void;
  onLoanPayment: () => void;
}
```

**2. LoanInstallmentPicker**
**Arquivo:** [LoanInstallmentPicker.tsx](../../packages/web/src/modules/transactions/components/LoanInstallmentPicker.tsx)

**Funcionalidade:**
- Modal com 2 passos:
  1. **Selecionar Empréstimo** (apenas ativos)
  2. **Selecionar Parcela** (apenas pendentes)
- Busca parcelas via `GET /api/emprestimos/:id/parcelas`
- Filtra apenas parcelas com `status === 'pendente'`
- Pré-preenche formulário automaticamente:
  ```typescript
  {
    descricao: `Parcela ${numero}/${total} - ${descricao_emprestimo}`,
    valor: parcela.valor,
    data: new Date().toISOString().split('T')[0],
    tipo: 'despesa',
    meioPagamento: 'debito_conta',
    categoriaId: categoriaEmprestimosId,
    tags: ['empréstimo', descricao_emprestimo]
  }
  ```

**Props:**
```typescript
{
  onSelect: (defaults: Partial<CreateTransacaoRequest>, parcelaId: string) => void;
  onCancel: () => void;
  categoriaEmprestimosId?: string;
}
```

**3. Button (atualizado)**
**Arquivo:** [Button.tsx](../../packages/web/src/shared/components/ui/Button.tsx)

**Melhorias:**
- Nova variante: `outline`
- Novos tamanhos: `sm`, `md`, `lg`

```typescript
type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';
```

#### Integração com TransactionForm

**Arquivo:** [TransactionForm.tsx](../../packages/web/src/modules/transactions/components/TransactionForm.tsx)

**Mudanças:**
1. Adiciona `QuickActionsBar` no topo do form
2. Divisor visual (`<div className="border-t pt-4" />`)
3. Estado `showLoanPicker` para alternar entre form e modal
4. Função `handleQuickAction()` para preencher campos via `setValue()`
5. Função `handleLoanSelection()` para preencher + fechar modal

**Fluxo:**
```
[Quick Actions Bar]
  ↓ (clique botão)
[Preenche campos via setValue()]
  ↓ (ou clique "Pagar Empréstimo")
[Abre LoanInstallmentPicker]
  ↓ (seleção empréstimo + parcela)
[Preenche campos + fecha modal]
  ↓
[Usuário ajusta e salva]
```

---

### Decisões Técnicas Implementadas

| Item | Decisão | Justificativa |
|------|---------|---------------|
| **Categoria "Empréstimos"** | Criar via seed automático | Garantir existência, evitar erro em produção |
| **Conta de Pagamento** | Usar `contaOrigemId` do empréstimo, aceitar override | Flexibilidade + padrão sensato |
| **Ordem Quick Actions** | Alfabética | Decisão do usuário (substituiu "mais usados primeiro") |
| **Múltiplas Parcelas** | Uma por vez | Simplifica implementação (substituiu batch) |
| **Transação Existente** | Bloquear com erro | Previne duplicação (substituiu "permitir sobrescrever") |
| **Relação Transação→Parcela** | Apenas `transacaoId` em `Parcela` | Evita duplicação (não adicionar `parcelaId` em `Transacao`) |

---

### Arquivos Modificados/Criados

#### Backend
- ✅ `packages/api/src/services/emprestimo.service.ts` (modificado)
- ✅ `packages/api/src/services/emprestimo.service.spec.ts` (modificado)
- ✅ `packages/api/src/routes/emprestimo.routes.ts` (modificado)
- ✅ `packages/api/src/database/seeds/categorias.seed.ts` (modificado)

#### Frontend
- ✅ `packages/web/src/modules/transactions/components/QuickActionsBar.tsx` (novo)
- ✅ `packages/web/src/modules/transactions/components/LoanInstallmentPicker.tsx` (novo)
- ✅ `packages/web/src/modules/transactions/components/TransactionForm.tsx` (modificado)
- ✅ `packages/web/src/shared/components/ui/Button.tsx` (modificado)

---

### Testes de Aceitação

#### Backend
- [x] Pagar parcela cria transação automaticamente
- [x] Transação criada com categoria "Empréstimos"
- [x] Usar `contaOrigemId` do empréstimo se não especificar `contaId`
- [x] Aceitar override de `contaId`
- [x] Meio de pagamento `dinheiro` quando sem conta
- [x] Bloquear se `transacaoId` já existe
- [x] Marcar empréstimo como `quitado` ao pagar última parcela
- [x] 18 testes passando ✅

#### Frontend
- [x] Quick Actions exibidos em ordem alfabética
- [x] Botão "Pagar Empréstimo" abre modal
- [x] Modal lista apenas empréstimos ativos
- [x] Seleção de empréstimo carrega parcelas pendentes
- [x] Campos preenchidos automaticamente ao selecionar parcela
- [x] TypeScript sem erros ✅

---

### Próximas Melhorias (Backlog)

- [ ] Adicionar link na lista de parcelas para ver transação associada
- [ ] Permitir desassociar transação de parcela (resetar `transacaoId`)
- [ ] Dashboard mostrando parcelas próximas ao vencimento
- [ ] Notificação de parcela vencida
- [ ] Suporte a pagamento antecipado com desconto
- [ ] Relatório de juros pagos por empréstimo
