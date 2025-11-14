# Issue #014: Gestão de Investimentos - Plano de Implementação

**Data:** 2025-10-15
**Status:** Pronto para iniciar (Issue #015 83% completa)

---

## QPO: Product Owner Artifacts

### 1. FEATURE OVERVIEW

**Feature Name:** Gestão de Investimentos e Portfólio

**One-line Description:** Sistema completo para rastrear investimentos financeiros, calcular rentabilidade, e vincular aplicações a metas financeiras.

**Business Value:**
- Usuários podem rastrear patrimônio investido além da conta corrente
- Cálculo automático de rentabilidade e projeções
- Vinculação de investimentos com metas financeiras (ex: aposentadoria)
- Dashboard unificado de patrimônio líquido (transações + investimentos)

**Key Metrics:**
- Número de investimentos cadastrados por usuário
- Taxa de vinculação investimentos ↔ metas (target: >60%)
- Frequência de atualização de `valorAtual` (manual até Fase 3)
- Uso de feature "Aportes Adicionais" (target: >30% dos investimentos)

**Target User Personas:**
1. **Investidor Iniciante** - Quer rastrear CDB/Tesouro Direto
2. **Investidor Intermediário** - Quer diversificar portfólio (ações, FIIs)
3. **Planejador Financeiro** - Quer vincular investimentos a metas de longo prazo

**Priority Level:** P1 (MVP Extended - após Issue #015)

---

### 2. USER STORIES

#### Primary User Stories

**US-1:** Como investidor iniciante, quero cadastrar meu primeiro CDB com valor aplicado e taxa de rendimento, para que eu possa rastrear quanto está rendendo.

**US-2:** Como investidor, quero registrar aportes adicionais no meu investimento, para que o sistema calcule o total investido corretamente.

**US-3:** Como investidor, quero atualizar o valor atual do investimento manualmente, para que eu possa ver minha rentabilidade acumulada.

**US-4:** Como investidor, quero vincular meu investimento a uma meta financeira (ex: "Aposentadoria"), para que o progresso da meta considere a valorização do investimento.

**US-5:** Como planejador financeiro, quero ver o progresso de uma meta que inclui transações de reserva + investimentos, para que eu saiba quanto falta para atingir meu objetivo.

**US-6:** Como investidor, quero registrar um resgate parcial do investimento, para que o sistema calcule o IR devido e crie transação de entrada na conta corrente.

**US-7:** Como investidor, quero ver uma lista de todos os meus investimentos ativos, para que eu possa monitorar meu portfólio.

**US-8:** Como investidor, quero filtrar investimentos por tipo (CDB, Ações, FIIs), para que eu possa analisar diversificação.

**US-9:** Como investidor, quero ver métricas do investimento (rentabilidade %, ganho/perda R$, total de aportes), para que eu possa avaliar performance.

**US-10:** Como investidor, quero desvincular investimento de uma meta, para que ele pare de contribuir para o progresso (sem deletar histórico).

#### Edge Case User Stories

**US-11:** Como investidor, quero criar investimento sem conta vinculada, para rastrear aplicações externas (ex: corretora externa).

**US-12:** Como investidor, quero registrar rendimento negativo (perda de capital), para que o sistema reflita valorização/desvalorização real.

**US-13:** Como investidor, quero ver investimentos próximos ao vencimento (30 dias), para que eu possa planejar reaplicação.

**US-14:** Como investidor, quero vincular 5+ investimentos diferentes à mesma meta, para diversificar dentro de um objetivo (ex: aposentadoria).

---

### 3. ACCEPTANCE CRITERIA

#### US-1: Cadastrar primeiro CDB

**Given:** Usuário autenticado, categoria "Investimentos" existe
**When:** Usuário preenche formulário com:
- Descrição: "CDB Banco X - 12 meses"
- Tipo: CDB
- Perfil de Risco: Conservador
- Valor Aplicado: R$ 5.000
- Valor Atual: R$ 5.000
- Data Aplicação: 2025-01-01
- Taxa Rendimento: 12% ao ano
- Liquidez: Vencimento
**Then:**
- ✅ Investimento criado com status `ativo`
- ✅ Se conta informada, transação automática criada (despesa, categoria "Investimentos")
- ✅ Investimento aparece na lista de investimentos ativos
- ✅ Métricas calculadas: rentabilidade 0%, ganho R$ 0

#### US-4: Vincular investimento a meta

**Given:** Investimento CDB existe, Meta "Aposentadoria" existe (valorAlvo: R$ 100.000)
**When:** Usuário vincula CDB à Meta "Aposentadoria"
**Then:**
- ✅ Investimento agora tem `metaId: aposentadoriaId`
- ✅ Progresso da meta recalculado automaticamente
- ✅ `calcularProgressoMetaV2()` retorna:
  - `fontes.investimentos`: R$ 5.000
  - `fontes.transacoes`: R$ 0 (se nenhuma reserva)
  - `fontes.total`: R$ 5.000
  - `percentual`: 5% (5000/100000)
- ✅ Card de meta exibe "1 investimento vinculado"

#### US-5: Progresso de meta com transações + investimentos

**Given:**
- Meta "Viagem" (valorAlvo: R$ 10.000)
- Transação de reserva vinculada: R$ 3.000 (reservaMeta: true)
- Investimento vinculado: valorAtual R$ 4.500
**When:** Chamar `calcularProgressoMetaV2(metaViagemId)`
**Then:**
- ✅ `valorAtual`: R$ 7.500
- ✅ `percentual`: 75%
- ✅ `fontes.transacoes`: R$ 3.000
- ✅ `fontes.investimentos`: R$ 4.500
- ✅ `fontes.total`: R$ 7.500
- ✅ `contribuicoes`: [transação, investimento] ordenado por data

#### US-6: Registrar resgate parcial

**Given:** Investimento CDB com valorAtual R$ 5.500, 180 dias desde aplicação
**When:** Usuário registra resgate parcial:
- Valor Bruto: R$ 2.000
- Conta Destino: Conta Corrente
**Then:**
- ✅ IR calculado: 22.5% sobre rendimento (R$ 500 rendimento → R$ 112.50 IR)
- ✅ Valor Líquido: R$ 1.887.50
- ✅ Investimento atualizado: valorAtual R$ 3.500, status `ativo`
- ✅ Transação automática criada: receita R$ 1.887.50, categoria "Rendimentos de Investimento"
- ✅ Registro de resgate adicionado ao histórico

---

### 4. DEPENDENCIES & CONSTRAINTS

#### Technical Dependencies

1. **Issue #015** (83% completa)
   - ✅ `calcularProgressoMetaV2()` implementada
   - ✅ Modelo Meta refatorado
   - ✅ Transação com `reservaMeta`
   - ⏳ Fase 5 (validação integração) será feita durante #014

2. **Mongoose & MongoDB** - Queries agregadas para cálculo de progresso

3. **Branded Types** - Novos tipos `InvestimentoId`, `AporteId`, `ResgateId`, `RendimentoId`

4. **Categorias**
   - Criar categoria "Investimentos" (despesa)
   - Criar categoria "Rendimentos de Investimento" (receita)

#### Feature Dependencies

- ✅ #002 (Modelo de Dados) - CONCLUÍDO
- ✅ #003 (Autenticação) - CONCLUÍDO
- ✅ #004 (Transações) - CONCLUÍDO
- ✅ #005 (Contas e Cartões) - CONCLUÍDO
- ✅ #008 (Metas e Orçamentos) - Backend CONCLUÍDO
- 🔄 #015 (Refatoração Metas) - 83% COMPLETO

#### Constraints

1. **Manual Input Only (MVP)** - Sem integração com APIs de corretoras (Fase 3+)
2. **IR Simplificado** - Tabela regressiva básica, sem considerar compensação de perdas
3. **Sem Projeções Complexas** - Projeção linear simples (sem volatilidade)
4. **Backend First** - Frontend será implementado em Fase 4-6

---

### 5. OUT OF SCOPE

**Explicitamente NÃO incluído nesta issue:**

❌ Integração com APIs de corretoras (B3, Clear, Rico)
❌ Atualização automática de cotações/preços
❌ Import de extratos de corretoras (CSV, Excel)
❌ Métricas avançadas (Sharpe Ratio, Beta, Alpha, Drawdown)
❌ Análise de correlação entre ativos
❌ Rebalanceamento automático de portfólio
❌ Notificações push de vencimento (apenas lista no dashboard)
❌ Multi-moeda (apenas BRL)
❌ Cálculo de come-cotas (fundos)
❌ Sincronização com planilhas Google Sheets/Excel

**Deferred para Fase 2+:**
- Dashboard de net worth (patrimônio líquido)
- Gráfico de evolução patrimonial
- Análise de diversificação por setor/região
- Comparação com benchmarks (CDI, Ibovespa)

---

### 6. SUCCESS METRICS

#### Quantifiable KPIs

1. **Adoption Rate**
   - Target: 40% dos usuários ativos criam ≥1 investimento nos primeiros 30 dias

2. **Meta Integration**
   - Target: 60% dos investimentos vinculados a metas

3. **Active Management**
   - Target: 30% dos investimentos recebem ≥1 aporte adicional ou atualização de valorAtual/mês

4. **Data Quality**
   - Target: <5% dos investimentos com valorAtual desatualizado (>90 dias sem update)

#### User Behavior Changes

- Usuários passam a rastrear patrimônio além de contas correntes
- Usuários vinculam investimentos a metas de longo prazo (aposentadoria, reserva emergência)
- Usuários registram resgates e reaplicações para manter histórico completo

---

### 7. TECHNICAL CONSIDERATIONS

#### Affected Packages

- **packages/api** - Models, Services, Routes
- **packages/shared** - Types (InvestimentoId, etc.)
- **packages/web** - Frontend (Fase 4+)

#### Database Schema Changes

1. **Nova Collection:** `investimentos`
2. **Transacao Model:** Adicionar campo `investimentoId?: InvestimentoId`
3. **Índices:**
   - `{ usuarioId: 1, status: 1 }`
   - `{ usuarioId: 1, tipoInvestimento: 1 }`
   - `{ metaId: 1 }`
   - `{ investimentoId: 1 }` (em Transacao)

#### API Contracts

**Novos Endpoints:**
- `POST /api/investimentos` - Criar investimento
- `GET /api/investimentos` - Listar (filtros: tipo, status, perfilRisco)
- `GET /api/investimentos/:id` - Buscar por ID
- `PUT /api/investimentos/:id` - Atualizar
- `DELETE /api/investimentos/:id` - Deletar
- `GET /api/investimentos/:id/metricas` - Métricas (rentabilidade, ganho/perda)
- `POST /api/investimentos/:id/aportes` - Registrar aporte
- `POST /api/investimentos/:id/resgates` - Registrar resgate
- `POST /api/investimentos/:id/rendimentos` - Registrar rendimento
- `POST /api/investimentos/:id/vincular-meta` - Vincular a meta
- `DELETE /api/investimentos/:id/desvincular-meta` - Desvincular
- `GET /api/investimentos/vencimentos-proximos` - Investimentos próximos vencimento

**Endpoints Atualizados:**
- `GET /api/metas/:id/progresso` - Já retorna investimentos agregados via `calcularProgressoMetaV2()`

#### Third-Party Integrations

Nenhuma (MVP é manual input only)

---

### 8. UI/UX REQUIREMENTS

#### Key User Flows

**Flow 1: Criar primeiro investimento**
1. User navega para /investimentos
2. Clica em "Novo Investimento"
3. Preenche formulário (tipo, valores, datas)
4. (Opcional) Vincula a meta existente
5. (Opcional) Seleciona conta de origem (cria transação automática)
6. Confirma → Investimento aparece na lista

**Flow 2: Visualizar progresso de meta com investimentos**
1. User navega para /metas
2. Card de meta exibe:
   - Progresso: 75% (R$ 7.500 / R$ 10.000)
   - Fontes: Transações R$ 3.000 | Investimentos R$ 4.500
3. User clica em card → Detalhe da meta
4. Lista de contribuições ordenada por data (transações + investimentos)

**Flow 3: Registrar resgate**
1. User navega para /investimentos/:id
2. Clica em "Registrar Resgate"
3. Seleciona tipo (parcial/total)
4. Informa valor bruto
5. Sistema calcula IR automaticamente
6. Confirma → Transação de entrada criada na conta

#### Mobile vs Desktop Considerations

- Desktop: Lista de investimentos com tabela (tipo, valor, rentabilidade)
- Mobile: Cards colapsáveis com métricas principais
- Ambos: Filtros por tipo, status, perfil de risco

#### Accessibility Requirements

- ARIA labels em formulários
- Keyboard navigation em listas
- Screen reader support para métricas (ex: "Rentabilidade: 12% ao ano")

---

## QPLAN: Technical Planning

### Architecture Overview

```
┌─────────────────────────────────────────────────┐
│           Frontend (packages/web)               │
│  - InvestmentForm, InvestmentList, Cards       │
│  - useInvestimentos() hooks                     │
└────────────────┬────────────────────────────────┘
                 │ REST API
┌────────────────┴────────────────────────────────┐
│           API Layer (packages/api)              │
│  - investimento.routes.ts (10 endpoints)        │
└────────────────┬────────────────────────────────┘
                 │
┌────────────────┴────────────────────────────────┐
│           Service Layer                         │
│  - investimentos.service.ts (CRUD + operations) │
│  - investment.calculator.ts (pure functions)    │
│  - investment.validation.ts (validations)       │
└────────────────┬────────────────────────────────┘
                 │
┌────────────────┴────────────────────────────────┐
│           Data Layer                            │
│  - InvestimentoModel (Mongoose)                 │
│  - TransacaoModel (updated with investimentoId) │
│  - MetaModel (no changes - query reversa)      │
└─────────────────────────────────────────────────┘
```

### Implementation Strategy

**Approach:** TDD (Test-Driven Development) + Feature-Based Organization

1. **Pure Functions First** - Calculator e validações
2. **Service Layer** - CRUD e operações complexas
3. **API Routes** - Endpoints e integração
4. **Frontend (Opcional)** - Hooks e componentes

### Existing Patterns to Reuse

**Pattern 1: Transação Automática (from Issue #006 - Empréstimos)**
```typescript
// Ao criar investimento
const investimento = await InvestimentoModel.create({...});
if (data.contaId) {
  await TransacaoModel.create({
    tipo: 'despesa',
    categoriaId: categoriaInvestimentos,
    investimentoId: investimento._id, // ✅ Link bidirecional
    ...
  });
}
```

**Pattern 2: Vinculação com Meta (from Issue #015)**
```typescript
// Vincular investimento a meta (sem update manual de progresso)
export const vincularInvestimentoAMeta = async (
  investimentoId: InvestimentoId,
  metaId: MetaId
): Promise<void> => {
  await InvestimentoModel.findByIdAndUpdate(investimentoId, { metaId });
  await atualizarStatusMeta(metaId); // Atualiza status automaticamente
};
```

**Pattern 3: Cálculo Dinâmico (from Issue #015)**
```typescript
// calcularProgressoMetaV2() já agrega investimentos
const investimentos = await InvestimentoModel.find({ metaId, status: 'ativo' });
const valorInvestimentos = investimentos.reduce((sum, inv) => sum + inv.valorAtual, 0);
```

### New Abstractions

**1. Pure Calculator Functions**
```typescript
// packages/api/src/services/investment.calculator.ts
export const calcularRentabilidade = (valorAplicado: number, valorAtual: number): number;
export const calcularAliquotaIR = (dataAplicacao: Date, dataResgate: Date, tipo: TipoInvestimento): number;
export const calcularValorLiquido = (valorBruto: number, valorAplicado: number, aliquota: number): number;
```

**2. Validation Layer**
```typescript
// packages/api/src/services/investment.validation.ts
export const validateInvestimento = (data: CreateInvestimentoDTO): ValidationResult;
export const validateResgate = (valorResgate: number, valorAtual: number): ValidationResult;
```

**3. Service Layer**
```typescript
// packages/api/src/services/investimentos.service.ts
export const createInvestimento = async (data: CreateInvestimentoDTO): Promise<IInvestimentoDocument>;
export const registrarAporte = async (data: RegistrarAporteDTO): Promise<{investimento, transacao?}>;
export const registrarResgate = async (data: RegistrarResgateDTO): Promise<{investimento, transacao?}>;
```

### Testing Strategy

**Unit Tests (>85% coverage):**
- `investment.calculator.spec.ts` - Pure functions (property-based testing com fast-check)
- `investment.validation.spec.ts` - Validações
- `investimentos.service.spec.ts` - Service layer (mocked DB)

**Integration Tests:**
- `investimento.routes.spec.ts` - E2E tests (real DB)
- Test flows: criar → vincular meta → registrar aporte → resgatar

**Property-Based Tests (fast-check):**
```typescript
test('rentabilidade sempre >= -100%', () => {
  fc.assert(fc.property(
    fc.float({ min: 0.01, max: 1000000 }),
    fc.float({ min: 0, max: 1000000 }),
    (aplicado, atual) => {
      const rent = calcularRentabilidade(aplicado, atual);
      return rent >= -100;
    }
  ));
});
```

---

## QUX: Test Scenarios

### Priority 1: Happy Path Flows (20 cenários)

**Scenario 1: Criar investimento CDB**
- **Given:** Usuário autenticado, categoria "Investimentos" existe
- **When:** POST /api/investimentos com dados válidos
- **Then:** Status 201, investimento criado, transação automática criada

**Scenario 2: Registrar aporte adicional**
- **Given:** Investimento CDB existe (valorAplicado R$ 5.000)
- **When:** POST /api/investimentos/:id/aportes {valor: 1000, contaId}
- **Then:** valorAplicado atualizado para R$ 6.000, histórico de aportes registrado, transação criada

**Scenario 3: Vincular investimento a meta**
- **Given:** Investimento e Meta existem
- **When:** POST /api/investimentos/:id/vincular-meta {metaId}
- **Then:** investimento.metaId atualizado, progresso da meta recalculado

**Scenario 4: Calcular progresso de meta com investimentos**
- **Given:** Meta com 1 transação reserva (R$ 3k) + 1 investimento (R$ 4.5k)
- **When:** GET /api/metas/:id/progresso
- **Then:** valorAtual R$ 7.5k, fontes.investimentos R$ 4.5k, percentual 75%

**Scenario 5: Registrar resgate total**
- **Given:** Investimento CDB (valorAtual R$ 5.500, 180 dias)
- **When:** POST /api/investimentos/:id/resgates {valorBruto: 5500, tipo: 'total'}
- **Then:** IR calculado (R$ 112.50), investimento.status='resgatado', transação receita criada

**Scenario 6: Atualizar valorAtual manualmente**
- **Given:** Investimento com valorAtual R$ 5.000
- **When:** PUT /api/investimentos/:id {valorAtual: 5250}
- **Then:** Investimento atualizado, rentabilidade recalculada (5%)

**Scenario 7: Listar investimentos ativos**
- **When:** GET /api/investimentos?status=ativo
- **Then:** Lista de investimentos com status 'ativo'

**Scenario 8: Filtrar por tipo**
- **When:** GET /api/investimentos?tipo=cdb
- **Then:** Apenas investimentos tipo CDB

**Scenario 9: Obter métricas**
- **Given:** Investimento com 6 meses de histórico
- **When:** GET /api/investimentos/:id/metricas
- **Then:** rentabilidade, ganhoPerda, totalAportes, totalRendimentos

**Scenario 10: Deletar investimento sem movimentações**
- **Given:** Investimento criado há 1 dia, sem aportes/resgates
- **When:** DELETE /api/investimentos/:id
- **Then:** Status 200, investimento deletado

**Scenario 11-20:** (Similar patterns for edge cases)

---

### Priority 2: Edge Cases (15 cenários)

**Scenario 21: Investimento com valor R$ 0,01**
- **Given:** Valor mínimo permitido
- **When:** POST /api/investimentos {valorAplicado: 0.01}
- **Then:** Criado com sucesso

**Scenario 22: Rendimento negativo (perda)**
- **Given:** Investimento valorAtual R$ 5.000
- **When:** POST /api/investimentos/:id/rendimentos {valor: -500, tipo: 'valorizacao'}
- **Then:** valorAtual R$ 4.500, percentual negativo

**Scenario 23: Resgate com IR=0 (LCI/LCA)**
- **Given:** Investimento tipo LCI
- **When:** Registrar resgate
- **Then:** IR = 0, valor líquido = valor bruto

**Scenario 24: Múltiplos investimentos na mesma meta (10+)**
- **Given:** 10 investimentos vinculados à mesma meta
- **When:** Calcular progresso
- **Then:** Agregação correta de todos os valorAtual

**Scenario 25: Investimento sem conta vinculada**
- **When:** POST /api/investimentos {contaId: null}
- **Then:** Criado sem transação automática

**Scenario 26-35:** (Additional edge cases)

---

### Priority 3: Error Conditions (10 cenários)

**Scenario 36: Criar investimento sem descrição**
- **When:** POST /api/investimentos {descricao: ''}
- **Then:** Status 400, error: "Descrição é obrigatória"

**Scenario 37: Valor aplicado ≤ 0**
- **When:** POST /api/investimentos {valorAplicado: 0}
- **Then:** Status 400, error: "Valor aplicado deve ser maior que zero"

**Scenario 38: Resgatar valor maior que valorAtual**
- **Given:** Investimento valorAtual R$ 5.000
- **When:** POST /api/investimentos/:id/resgates {valorBruto: 6000}
- **Then:** Status 400, error: "Valor de resgate excede valorAtual"

**Scenario 39: Vincular a meta inexistente**
- **When:** POST /api/investimentos/:id/vincular-meta {metaId: 'invalid'}
- **Then:** Status 404, error: "Meta não encontrada"

**Scenario 40-45:** (Additional error scenarios)

---

### Priority 4: Performance Requirements (5 cenários)

**Scenario 46: Carregar lista de 100 investimentos < 300ms**
- **Given:** 100 investimentos no banco
- **When:** GET /api/investimentos
- **Then:** Response time < 300ms

**Scenario 47: Calcular progresso com 20 investimentos < 500ms**
- **Given:** Meta com 20 investimentos vinculados
- **When:** GET /api/metas/:id/progresso
- **Then:** Response time < 500ms

**Scenario 48-50:** (Additional performance tests)

---

### Priority 5: Integration with Other Features (6 cenários)

**Scenario 51: Transação de aplicação aparece em extrato**
- **Given:** Investimento criado com contaId
- **When:** GET /api/transacoes?contaId=X
- **Then:** Transação de despesa "Aplicação..." aparece

**Scenario 52: Orçamento considera investimentos**
- **Given:** Orçamento categoria "Investimentos" R$ 5.000/mês
- **When:** Criar investimento R$ 3.000
- **Then:** Dashboard mostra consumo de 60% do orçamento

**Scenario 53-56:** (Additional integration scenarios)

---

**Total: 56 cenários de teste priorizados**

---

## Implementation Status

### ✅ Phase 1: Foundation - COMPLETE (2025-10-15)

**Branch:** `feature/014-gestao-investimentos`
**Commit:** `f577869` - feat(api,shared): add Investimento model and types

**What Was Built:**

1. **Shared Types Package** (`packages/shared/src/types/investimento.types.ts`):
   - ✅ 12 investment types (CDB, LCI, LCA, Tesouro Direto, Ações, FIIs, CRI/CRA, Debêntures, Poupança, Previdência, Outro)
   - ✅ Enums: `TipoInvestimento`, `PerfilRisco`, `LiquidezInvestimento`, `StatusInvestimento`, `TipoRendimento`, `TipoResgate`, `FonteAtualizacao`
   - ✅ Subdocument types: `Aporte`, `Resgate`, `Rendimento` (with _id fields)
   - ✅ Complete DTOs: `CreateInvestimentoDTO`, `UpdateInvestimentoDTO`, `RegistrarAporteDTO`, `RegistrarResgateDTO`, `RegistrarRendimentoDTO`
   - ✅ Response type: `InvestimentoResponseDTO` with `MetricasInvestimento`
   - ✅ 200+ lines of comprehensive type definitions
   - ✅ Exported from `packages/shared/src/types/index.ts`

2. **Investimento Model** (`packages/api/src/models/investimento.model.ts`):
   - ✅ Full Mongoose schema with 18 main fields
   - ✅ Embedded subdocuments: `aportes[]`, `resgates[]`, `rendimentos[]` (with ObjectId _id)
   - ✅ 4 compound indexes for efficient queries:
     - `{ usuarioId: 1, status: 1 }`
     - `{ usuarioId: 1, tipoInvestimento: 1 }`
     - `{ metaId: 1 }`
     - `{ usuarioId: 1, dataVencimento: 1 }`
   - ✅ Pre-save validation hooks:
     - dataVencimento > dataAplicacao
     - Allow negative returns (perda de capital)
   - ✅ References: `usuarioId`, `contaId`, `metaId`, `transacaoInicialId`
   - ✅ 347 lines following existing patterns from Issue #006 (Empréstimos)

3. **Branded IDs** (`packages/api/src/models/types/branded-ids.ts`):
   - ✅ `InvestimentoId`, `AporteId`, `ResgateId`, `RendimentoId`
   - ✅ Helper functions: `asInvestimentoId()`, `asAporteId()`, `asResgateId()`, `asRendimentoId()`

4. **Transacao Model Update** (`packages/api/src/models/transacao.model.ts`):
   - ✅ Added `investimentoId?: InvestimentoId` field
   - ✅ Added index for efficient queries
   - ✅ Bidirectional link: Investimento ↔ Transação

**Validation:**
- ✅ Biome formatting passing (1 file checked, 1 file fixed)
- ✅ TypeScript type check passing (no new errors introduced)
- ✅ Follows patterns from Issue #006 (Empréstimos) and #015 (Metas)
- ✅ All embedded subdocuments have `_id: true` for tracking
- ✅ Proper validation messages in schema

**Architecture Decisions:**
- ✅ Query reversa pattern (no bidirectional arrays in Meta)
- ✅ Embedded subdocuments for aportes/resgates/rendimentos (following Empréstimo pattern)
- ✅ Bidirectional link via `investimentoId` in Transacao (following established pattern)
- ✅ Pre-save hooks for data integrity
- ✅ Compound indexes for common queries

---

### ✅ Phase 2: Pure Calculator Functions & Validation - COMPLETE (2025-10-15)

**What Was Built:**

1. **Calculator Functions** (`packages/api/src/services/investment.calculator.ts`):
   - ✅ `calcularRentabilidade()` - Calcula rentabilidade acumulada em percentual
   - ✅ `calcularGanhoPerda()` - Calcula ganho/perda absoluto em R$
   - ✅ `calcularAliquotaIR()` - Calcula alíquota de IR conforme tabela regressiva
     - Tipos isentos: LCI/LCA, Poupança
     - Tabela regressiva: até 180 dias (22.5%), até 360 (20%), até 720 (17.5%), acima (15%)
   - ✅ `calcularIR()` - Calcula valor de IR sobre rendimento
   - ✅ `calcularValorLiquido()` - Calcula valor líquido após dedução de IR
   - ✅ `calcularRentabilidadeAnualizada()` - Calcula CAGR (Compound Annual Growth Rate)
   - ✅ `projetarValorFuturo()` - Projeta valor futuro com taxa de rendimento
   - ✅ **43 tests** passing (including property-based tests with fast-check)
   - ✅ 100% test coverage on pure functions

2. **Validation Functions** (`packages/api/src/services/investment.validation.ts`):
   - ✅ Pure validation helpers:
     - `validarValorPositivo()` - Valida valores > 0
     - `validarData()` - Valida datas ISO com verificação de overflow
     - `validarDataFutura()` - Valida se data é futura
     - `validarDataAplicacaoVencimento()` - Valida relação entre datas
     - `validarTaxaRendimento()` - Valida taxa entre 0-1000%
     - `validarResgateValores()` - Valida se resgate não excede valorAtual
   - ✅ DTO validators:
     - `validarCreateInvestimento()` - Valida criação de investimento
     - `validarUpdateInvestimento()` - Valida atualização
     - `validarRegistrarAporte()` - Valida registro de aporte
     - `validarRegistrarResgate()` - Valida resgate com contexto do investimento
     - `validarRegistrarRendimento()` - Valida registro de rendimento
   - ✅ **36 tests** passing with comprehensive edge case coverage
   - ✅ Returns `ValidationErrors` object for client-friendly error messages

3. **Category Seeds** (`packages/api/src/database/seeds/categorias.seed.ts`):
   - ✅ Added "Investimentos" category (despesa)
   - ✅ Added "Rendimentos de Investimento" category (receita)

**Quality Metrics:**
- ✅ **79 total tests passing** (43 calculator + 36 validation)
- ✅ TDD approach: tests written first, implementation follows
- ✅ Property-based testing with fast-check for invariants
- ✅ All code passes biome formatting and linting
- ✅ Cyclomatic complexity ≤10 (refactored validations to reduce complexity)
- ✅ Early returns, no deep nesting
- ✅ Pure functions: no side effects, fully testable

**Dependencies Installed:**
- ✅ `fast-check` for property-based testing (161 packages added)

---

### 🔄 Phase 3: Service Layer - IN PROGRESS (2025-10-15)

**What Was Built:**

1. **Investimentos Service** (`packages/api/src/services/investimentos.service.ts`):
   - ✅ `createInvestimento()` - Cria novo investimento
     - Validates input with `validarCreateInvestimento()`
     - Creates Investimento document
     - Creates automatic Transacao when `contaId` provided
     - Links bidirectional: `investimento.transacaoInicialId` ↔ `transacao.investimentoId`
     - Uses `meioPagamento: 'debito_conta'` for transaction
     - Searches for "Investimentos" category (created in seed)
   - ✅ `getInvestimentoById()` - Busca investimento por ID
   - ✅ `listInvestimentosByUser()` - Lista investimentos com filtros
     - Filters: `status`, `tipoInvestimento`, `perfilRisco`
     - Sorted by `dataAplicacao` (most recent first)
   - ✅ **16 integration tests** passing (MongoDB)

2. **Integration Tests** (`packages/api/src/services/investimentos.service.spec.ts`):
   - ✅ Tests createInvestimento:
     - Creates investment with valid data
     - Creates automatic transaction when contaId provided
     - Does not create transaction when contaId is undefined
     - Validates required fields (descrição, valorAplicado, valorAtual, dataAplicacao)
     - Validates date relationships (vencimento > aplicação)
     - Allows investment without dataVencimento
     - Links to meta when metaId provided
   - ✅ Tests getInvestimentoById:
     - Returns existing investment
     - Returns null for non-existent ID
   - ✅ Tests listInvestimentosByUser:
     - Lists all user investments
     - Filters by status, tipo, perfilRisco
     - Orders by dataAplicacao DESC
   - ✅ Uses real MongoDB connection (docker container)
   - ✅ Proper setup/teardown with beforeAll/afterAll

**Infrastructure:**
- ✅ MongoDB Docker container running on port 27017
- ✅ Test database: `my-billings-test-investimentos`
- ✅ Clean slate: collections cleared before each test

**Quality Metrics:**
- ✅ **95 total tests passing** (79 pure functions + 16 service/integration)
- ✅ All biome checks passing
- ✅ Follows existing patterns from emprestimo.service.ts
- ✅ Integration tests with real MongoDB
- ✅ Transaction creation follows established patterns

**Pending (Phase 3 - Service Layer):**
- ⏳ `registrarAporte()` - Register additional contribution
- ⏳ `registrarResgate()` - Register withdrawal (partial/total)
- ⏳ `registrarRendimento()` - Register return/yield
- ⏳ `updateInvestimento()` - Update investment details
- ⏳ `deleteInvestimento()` - Delete investment
- ⏳ `vincularInvestimentoAMeta()` - Link to goal
- ⏳ `desvincularInvestimentoDeMeta()` - Unlink from goal
- ⏳ `calcularMetricas()` - Calculate investment metrics

---

## Next Steps

1. ✅ **Validar plano com stakeholders**
2. ✅ **Criar branch:** `feature/014-gestao-investimentos`
3. ✅ **Phase 1:** Foundation (Models + Types) - **COMPLETE**
4. ✅ **Phase 2:** Pure Calculator Functions & Validation - **COMPLETE**
5. 🔄 **Phase 3:** Service Layer - **IN PROGRESS**
   - ✅ Basic CRUD: create, get, list
   - ⏳ Operations: aporte, resgate, rendimento
   - ⏳ Meta integration: vincular, desvincular
6. ⏳ **Phase 4:** API Routes & Integration
7. ⏳ **Phase 5:** Frontend Components
8. ⏳ **Phase 6:** End-to-End Testing

---

**🎯 Current Status: Phase 3 (Service Layer) - 60% Complete**

**Test Coverage:** 95 tests passing (79 pure functions + 16 service/integration)
