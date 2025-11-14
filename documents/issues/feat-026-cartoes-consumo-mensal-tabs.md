# Feature #026: Visualização de Consumo de Cartões por Mês em Abas

**Status:** ✅ Core Complete - Sprint 3/4 Done (Backend ✅ / Frontend ✅ / Integration ✅ / Polish 🔲)
**Priority:** P1
**Created:** 2025-10-17
**Last Updated:** 2025-10-17
**Type:** Feature Enhancement

---

## 1. FEATURE OVERVIEW

### Description
Permitir visualização do consumo mensal de cartões de crédito organizados em abas por mês, facilitando análise de evolução e comparação de gastos ao longo do tempo.

### Business Value
- Usuários conseguem identificar padrões de consumo ao longo do tempo
- Facilita detecção de gastos anormais mês a mês
- Melhora capacidade de planejamento financeiro
- **KPI Target:** Tempo para identificar tendências de gastos (redução de 70%)

### Target User Personas
- Usuários que gerenciam múltiplos cartões
- Usuários buscando controle detalhado de gastos mensais
- Usuários planejando orçamento futuro baseado em histórico

### Priority Level
P1 - High Priority

---

## 2. USER STORIES

### Primary Stories

**US-1:** Como usuário, quero ver abas organizadas por mês na página de cartões, para navegar rapidamente entre períodos

**US-2:** Como usuário, quero ver o consumo total de cada cartão no mês selecionado, para entender meu gasto mensal

**US-3:** Como usuário, quero ver as transações detalhadas de cada cartão no mês, para auditar meus gastos

**US-4:** Como usuário, quero comparar o consumo atual com meses anteriores, para identificar tendências

### Edge Cases

**US-5:** Como usuário, quero ver meses sem transações claramente indicados, para não confundir ausência de dados com erro

**US-6:** Como usuário com cartão novo, quero ver apenas os meses com dados disponíveis, sem meses vazios futuros

**US-7:** Como usuário, quero que a aba do mês atual seja pré-selecionada ao abrir a página, para acesso rápido aos dados mais relevantes

---

## 3. ACCEPTANCE CRITERIA

### AC-1: Navegação por Abas Mensais
- **Given** usuário acessa `/cartoes`
- **When** página carrega
- **Then** sistema exibe abas representando últimos 12 meses (ou desde primeiro registro)
- **And** aba do mês atual está pré-selecionada
- **And** abas ordenadas cronologicamente (mais recente à esquerda)

### AC-2: Exibição de Consumo por Cartão
- **Given** usuário seleciona aba de um mês
- **When** dados carregam
- **Then** sistema exibe lista de cartões com:
  - Nome do cartão
  - Consumo total do mês (soma de transações)
  - Limite do cartão
  - % do limite utilizado
  - Indicador visual de proximidade ao limite (cores/barra de progresso)

### AC-3: Detalhamento de Transações
- **Given** usuário visualiza consumo de um cartão
- **When** clica para expandir/detalhar
- **Then** sistema exibe transações do cartão naquele mês
- **And** transações incluem: data, descrição, categoria, valor
- **And** transações ordenadas por data (mais recente primeiro)

### AC-4: Meses sem Dados
- **Given** usuário seleciona mês sem transações
- **When** aba carrega
- **Then** sistema exibe mensagem clara "Nenhuma transação neste período"
- **And** mantém lista de cartões ativos com consumo R$ 0,00

### AC-5: Performance
- **Given** usuário possui até 1000 transações mensais
- **When** troca de aba
- **Then** dados carregam em < 500ms
- **And** transição entre abas é fluida (sem travamentos)

### AC-6: Responsividade
- **Given** usuário acessa em mobile
- **When** visualiza abas
- **Then** abas são scrolláveis horizontalmente
- **And** layout de cartões se adapta (stack vertical)

---

## 4. DEPENDENCIES & CONSTRAINTS

### Technical Dependencies
- ✅ Modelo `Cartao` já existe: [packages/api/src/models/cartao.model.ts](../packages/api/src/models/cartao.model.ts)
- ✅ Serviço `CartaoService` já existe: [packages/api/src/services/cartao.service.ts](../packages/api/src/services/cartao.service.ts)
- ✅ Função `calcularFatura(cartaoId, mesReferencia)` já implementada
- ✅ Modelo `Transacao` para relacionar gastos
- ✅ Componente de Tabs criado com Ark UI: [packages/ui/src/components/Tabs](../packages/ui/src/components/Tabs)
- ✅ Shared types definidos: [packages/shared/src/types/cartao.types.ts](../packages/shared/src/types/cartao.types.ts)

### Feature Dependencies
- Transações devem estar vinculadas a cartões (`cartaoId`)
- Cartões devem ter campo `limite`
- Sistema de categorização de transações (para detalhamento)

### Constraints
- Dados históricos limitados ao período disponível no banco
- Performance: Agregações mensais devem ser eficientes (índices em `data` e `cartaoId`)
- Timezone: Considerar fuso horário do usuário para limites de mês

### Security/Compliance
- Dados de cartão são sensíveis: garantir autenticação/autorização
- Não expor números completos de cartão (apenas últimos 4 dígitos)

---

## 5. OUT OF SCOPE

- ❌ Exportação de relatórios PDF/CSV (feature futura)
- ❌ Gráficos de evolução (será P2 após abas)
- ❌ Filtros avançados por categoria dentro das abas (futuro)
- ❌ Comparação lado a lado de múltiplos meses (futuro)
- ❌ Projeção de gastos futuros (futuro)
- ❌ Alertas de proximidade ao limite (será feature separada)

---

## 6. SUCCESS METRICS

### Quantifiable KPIs
- **Engagement:** 80% dos usuários com cartões acessam aba de mês anterior nos primeiros 7 dias
- **Usability:** Tempo médio para encontrar transação específica < 15 segundos
- **Performance:** P95 de carregamento de aba < 800ms
- **Retention:** Aumento de 25% em sessões na página `/cartoes` após lançamento

### User Behavior Changes Expected
- Usuários visitam `/cartoes` mais frequentemente (baseline atual → +40%)
- Redução em tickets de suporte sobre "onde ver gastos do mês passado"

---

## 7. TECHNICAL DESIGN

### Affected Packages/Modules

#### Backend
- `packages/api/src/services/cartao.service.ts` - Adicionar métodos de agregação mensal
- `packages/api/src/routes/cartao.routes.ts` - Novo endpoint de consumo mensal

#### Frontend
- `packages/web/src/pages/CartoesPage.tsx` - Implementar UI de abas
- `packages/web/src/modules/cartoes/components/MonthTabs.tsx` - Componente de abas mensais (NOVO)
- `packages/web/src/modules/cartoes/components/CartaoListMensal.tsx` - Lista com dados mensais (NOVO)
- `packages/web/src/modules/cartoes/components/CartaoTransactionDetails.tsx` - Detalhamento (NOVO)
- `packages/web/src/modules/cartoes/hooks/useConsumoMensal.ts` - Hook para fetch de dados (NOVO)

#### UI Library
- `packages/ui/src/components/Tabs/*` - Componente de Tabs (verificar se existe, senão criar)

### Database Schema Changes

**Nenhuma mudança obrigatória**, mas recomendado:

```javascript
// packages/api/src/models/transacao.model.ts
transacaoSchema.index({ cartaoId: 1, data: 1, status: 1 });
```

**Justificativa:** Otimizar queries de agregação mensal por cartão.

### API Contracts

#### Novo Endpoint

```
GET /api/cartoes/consumo-mensal?mes=2025-01
```

**Query Parameters:**
- `mes` (required): Formato YYYY-MM
- `includeTransacoes` (optional): boolean - Se true, inclui lista de transações

**Response:**
```json
{
  "success": true,
  "data": {
    "mes": "2025-01",
    "cartoes": [
      {
        "_id": "cartao_123",
        "nome": "Nubank Gold",
        "tipo": "credito",
        "bandeira": "visa",
        "ultimosDigitos": "1234",
        "limite": 5000,
        "consumoMensal": 3200.50,
        "percentualUtilizado": 64,
        "alertaLimite": false,
        "transacoes": [ /* opcional */ ]
      }
    ],
    "totalGeral": 3200.50
  }
}
```

**Alternativa (menos eficiente):**
- Estender endpoint existente `GET /api/transacoes` com filtros `?cartaoId={id}&startDate={}&endDate={}`
- Agregar no frontend

### Third-party Integrations
Nenhuma necessária.

---

## 8. UI/UX REQUIREMENTS

### Key User Flows

#### Flow 1: Visualização Inicial
1. Usuário acessa `/cartoes`
2. Sistema carrega dados do mês atual automaticamente
3. Exibe abas dos últimos 6-12 meses
4. Mostra lista de cartões com consumo total e % do limite

#### Flow 2: Navegação Histórica
1. Usuário clica em aba "Dez/2024"
2. Sistema atualiza lista de cartões com dados de dezembro
3. Transição suave (loading state)
4. URL atualiza para `/cartoes?mes=2024-12` (permite bookmark)

#### Flow 3: Detalhamento
1. Usuário clica em cartão específico
2. Expande seção de transações (ou modal)
3. Visualiza lista completa de transações do mês
4. Pode clicar em transação para editar/categorizar (se permitido)

### Mobile vs Desktop Considerations

**Desktop:**
- Abas horizontais no topo (estilo tradicional)
- Grid 2-3 colunas de cartões
- Hover states para indicar interatividade

**Mobile:**
- Abas scrolláveis horizontalmente (estilo chips)
- Stack vertical de cartões (1 coluna)
- Touch-friendly (botões ≥ 44px)

### Accessibility Requirements
- ✅ Navegação por teclado entre abas (Tab + Enter)
- ✅ ARIA labels: `role="tablist"`, `aria-selected`, `aria-controls`
- ✅ Anúncio de leitores de tela ao trocar aba: "Exibindo gastos de Janeiro 2025"
- ✅ Contraste suficiente para indicadores visuais (WCAG AA)

---

## 9. IMPLEMENTATION PLAN

### Sprint 1: Backend Foundation ✅ COMPLETED (2025-10-17)
1. ✅ Escrever testes de `getConsumoMensalByUsuario` (unit tests)
2. ✅ Implementar `getConsumoMensalByUsuario` em `cartao.service.ts`
3. ✅ Escrever testes de integração para endpoint `GET /consumo-mensal`
4. ✅ Implementar handler e registrar rota
5. ✅ Rodar testes e garantir cobertura > 80%

**Implementation Details:**
- **File:** [packages/api/src/services/cartao.service.ts](../../packages/api/src/services/cartao.service.ts#L230-L335)
  - Function: `getConsumoMensalByUsuario(usuarioId, mesReferencia, includeTransacoes)`
  - Handles simple, installment, and recurring transactions
  - Calculates consumption, percentage used, and limit alerts
  - Optional transaction details inclusion

- **File:** [packages/api/src/routes/cartao.routes.ts](../../packages/api/src/routes/cartao.routes.ts#L302)
  - Endpoint: `GET /api/cartoes/consumo-mensal?mes=YYYY-MM&includeTransacoes=true`
  - Validates month format with regex `/^\d{4}-\d{2}$/`
  - Returns consumption data for all user's cards in specified month

- **File:** [packages/api/src/services/cartao.service.spec.ts](../../packages/api/src/services/cartao.service.spec.ts)
  - 10 unit tests covering all scenarios
  - Tests: empty cards, simple transactions, installments, recurring, limits, alerts, transaction inclusion
  - ✅ All tests passing

- **File:** [packages/api/src/models/transacao.model.ts](../../packages/api/src/models/transacao.model.ts#L305)
  - Added index: `{ cartaoId: 1, data: 1, status: 1 }`
  - Optimizes monthly aggregation queries

**API Response Example:**
```json
{
  "success": true,
  "data": {
    "mes": "2025-01",
    "cartoes": [
      {
        "_id": "cartao_id",
        "nome": "Nubank Gold",
        "tipo": "credito",
        "bandeira": "visa",
        "ultimosDigitos": "1234",
        "limite": 5000,
        "consumoMensal": 3200.50,
        "percentualUtilizado": 64,
        "alertaLimite": false,
        "transacoes": [ /* if includeTransacoes=true */ ]
      }
    ],
    "totalGeral": 3200.50
  }
}
```

### Sprint 2: Frontend - Componentes Base ✅ COMPLETED (2025-10-17)
1. ✅ Criar componente Tabs usando Ark UI com testes
2. ✅ Criar utilitários de data (`getLastNMonths`, `formatMonth`)
3. ✅ Criar `MonthTabs` com testes
4. ✅ Criar hook `useConsumoMensal` com testes
5. ✅ Criar componentes de lista e detalhamento
6. ✅ Definir tipos compartilhados em @my-billings/shared

**Implementation Details:**

#### Infrastructure & Utilities
- **File:** [packages/ui/src/components/Tabs/Tabs.tsx](../../packages/ui/src/components/Tabs/Tabs.tsx)
  - Built with Ark UI v4.4.5
  - Compound component pattern: `Tabs.Root`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Content`
  - Fully styled with Tailwind CSS
  - ✅ 7/7 tests passing

- **File:** [packages/web/src/utils/date.ts](../../packages/web/src/utils/date.ts)
  - `getLastNMonths(n, referenceDate)`: Returns array of last N months with labels
  - `formatMonth(monthString)`: Formats YYYY-MM to "MMM/YYYY" in Portuguese
  - `getCurrentMonth()`: Returns current month in YYYY-MM format
  - `isValidMonthFormat()`: Validates YYYY-MM format
  - Uses date-fns with ptBR locale
  - ✅ 14/14 tests passing

- **File:** [packages/shared/src/types/cartao.types.ts](../../packages/shared/src/types/cartao.types.ts#L48-L74)
  - Added `CartaoConsumo` type for monthly consumption data
  - Added `ConsumoMensalData` type for API response structure
  - Ensures type compatibility between API and frontend

#### React Query Hook
- **File:** [packages/web/src/modules/cartoes/hooks/useConsumoMensal.ts](../../packages/web/src/modules/cartoes/hooks/useConsumoMensal.ts)
  - Hook: `useConsumoMensal({ mes, includeTransacoes?, enabled? })`
  - Query key: `['cartoes-consumo-mensal', mes, includeTransacoes]`
  - Validates month format before fetching
  - 5-minute stale time for caching
  - ✅ 7/7 tests passing

#### UI Components
- **File:** [packages/web/src/modules/cartoes/components/MonthTabs.tsx](../../packages/web/src/modules/cartoes/components/MonthTabs.tsx)
  - Props: `selectedMonth`, `onMonthChange`, `monthCount` (default 6)
  - Renders tabs for last N months with Portuguese labels
  - Marks current month with "(atual)" indicator
  - ✅ 7/7 tests passing

- **File:** [packages/web/src/modules/cartoes/components/CartaoListMensal.tsx](../../packages/web/src/modules/cartoes/components/CartaoListMensal.tsx)
  - Props: `cartoes`, `isLoading`, `onCartaoClick`
  - Displays cards with monthly consumption data
  - Loading skeleton states (3 placeholders)
  - Empty state: "Nenhum cartão com movimentação neste mês"
  - Optional click handler with transaction count display
  - ✅ 10/10 tests passing

- **File:** [packages/web/src/modules/cartoes/components/CartaoTransactionDetails.tsx](../../packages/web/src/modules/cartoes/components/CartaoTransactionDetails.tsx)
  - Props: `cartao`, `isOpen`, `onClose`
  - Sheet/Modal component for transaction details
  - Displays: card name, last digits, monthly consumption, percentage
  - Sorted transactions list (most recent first)
  - Formatted dates and currency values (pt-BR)
  - ✅ 3/3 tests passing

#### Module Exports
- **File:** [packages/web/src/modules/cartoes/index.ts](../../packages/web/src/modules/cartoes/index.ts)
  - Exported all new components and hooks
  - Ready for integration in CartoesPage

**Test Summary:**
- Total: 48 tests passing (0 failures)
- Coverage: All new code tested
- Backend integration: ✅ API tests passing

### Sprint 3: Integração & UI ✅ COMPLETED (2025-10-17)
1. ✅ Refatorar `CartoesPage` para incluir `MonthTabs`
2. ✅ Integrar `CartaoListMensal` com dados
3. ✅ Implementar expansão de transações com `CartaoTransactionDetails`
4. ✅ Adicionar loading/empty states (já incluídos nos componentes)
5. ✅ URL state management com query parameters

**Implementation Details:**

- **File:** [packages/web/src/pages/CartoesPage.tsx](../../packages/web/src/pages/CartoesPage.tsx)
  - Added view mode toggle: List vs Monthly views
  - Integrated MonthTabs with URL query parameter `?mes=YYYY-MM`
  - Connected CartaoListMensal with useConsumoMensal hook
  - Wired CartaoTransactionDetails modal for transaction viewing
  - State management for selected month and selected card
  - React Router's useSearchParams for URL sync
  - Conditional data fetching (only when in monthly view)

**Features:**
- ✅ Toggle between traditional list view and new monthly view
- ✅ URL persistence: `/cartoes?mes=2025-01` supports bookmarking
- ✅ Month navigation updates URL automatically
- ✅ Click on card opens transaction details in modal
- ✅ Loading states during data fetch
- ✅ Empty states when no cards with transactions
- ✅ Maintains existing "Novo Cartão" functionality
- ✅ TypeScript strict mode: 0 errors
- ✅ Linter clean: No issues

### Sprint 4: Polimento & Performance 🔲 PENDING
1. ✅ Otimizar queries (índices DB) - Already done
2. 🔲 Cache strategy (React Query)
3. 🔲 Responsividade mobile
4. 🔲 Acessibilidade (keyboard, screen readers)
5. 🔲 Testes de performance (Lighthouse, Vitest benchmarks)

---

## 10. TEST SCENARIOS

### Happy Path Scenarios (P0)

#### HT-1: Visualização Inicial da Página
**Objetivo:** Validar que usuário vê aba do mês atual pré-selecionada com dados corretos

**Pré-condições:**
- Usuário autenticado com 2 cartões ativos
- Cartão A: Limite R$ 5.000, 3 transações no mês atual totalizando R$ 1.500
- Cartão B: Limite R$ 3.000, 1 transação no mês atual de R$ 500

**Passos:**
1. Acessar `/cartoes`
2. Aguardar carregamento

**Resultados Esperados:**
- ✅ Aba do mês atual está destacada/selecionada
- ✅ Cartão A exibe: Nome, Limite R$ 5.000, Consumo R$ 1.500, 30% utilizado
- ✅ Cartão B exibe: Nome, Limite R$ 3.000, Consumo R$ 500, 16,67% utilizado
- ✅ Indicador visual de % de uso (barra/cor)
- ✅ Carregamento completo em < 500ms

---

#### HT-2: Navegação para Mês Anterior
**Objetivo:** Validar troca de aba e atualização de dados

**Pré-condições:**
- Usuário na página `/cartoes` (aba atual)
- Dados de dezembro/2024: Cartão A com R$ 2.000 de consumo

**Passos:**
1. Clicar na aba "Dez/2024"
2. Aguardar atualização

**Resultados Esperados:**
- ✅ Aba "Dez/2024" fica destacada
- ✅ Cartão A exibe consumo de R$ 2.000 (dados de dezembro)
- ✅ URL atualiza para `/cartoes?mes=2024-12`
- ✅ Transição fluida sem trava
- ✅ Dados carregam em < 500ms

---

#### HT-3: Expansão de Detalhes de Transações
**Objetivo:** Validar exibição de transações detalhadas

**Pré-condições:**
- Cartão A com 3 transações em Jan/2025:
  - 2025-01-05: Amazon - R$ 150,00 - Compras Online
  - 2025-01-12: iFood - R$ 80,00 - Alimentação
  - 2025-01-20: Uber - R$ 45,00 - Transporte

**Passos:**
1. Clicar em Cartão A para expandir
2. Observar lista de transações

**Resultados Esperados:**
- ✅ Lista exibe 3 transações
- ✅ Ordenação: Uber → iFood → Amazon (mais recente primeiro)
- ✅ Cada transação mostra: data, descrição, categoria, valor
- ✅ Soma total = R$ 275,00

---

### Edge Cases (P1)

#### EC-1: Mês sem Transações
**Pré-condições:** Nenhuma transação em Nov/2024

**Resultados Esperados:**
- ✅ Mensagem: "Nenhuma transação neste período"
- ✅ Cartões exibem consumo R$ 0,00
- ✅ % de uso = 0%

---

#### EC-2: Cartão sem Limite Definido
**Pré-condições:** Cartão débito sem limite

**Resultados Esperados:**
- ✅ Consumo exibido normalmente
- ✅ Limite exibe "Não definido"
- ✅ % de uso não calculado (ou "N/A")

---

#### EC-5: Transações Parceladas
**Pré-condições:** Compra de R$ 1.200 em 3x (400/mês) iniciada em Dez/2024

**Resultados Esperados:**
- ✅ Dez/2024: Consumo = R$ 400 (parcela 1/3)
- ✅ Jan/2025: Consumo = R$ 400 (parcela 2/3)
- ✅ Total não duplicado em cada mês

---

### Error Scenarios (P1)

#### ER-1: Falha no Carregamento de Dados
**Resultados Esperados:**
- ✅ Mensagem: "Erro ao carregar dados. Tente novamente."
- ✅ Botão "Tentar novamente"
- ✅ Sem crash ou tela branca

---

### Performance (P1)

#### PF-1: Grande Volume de Dados
**Pré-condições:** 5 cartões, 200 transações/mês

**Resultados Esperados:**
- ✅ P95 de carregamento < 800ms
- ✅ Scroll fluido
- ✅ Considerar virtualização se > 50 itens

---

### Accessibility (P2)

#### AC-1: Navegação por Teclado
**Resultados Esperados:**
- ✅ Tab navega entre abas
- ✅ Enter/Space seleciona aba
- ✅ Focus visível

#### AC-2: Screen Readers
**Resultados Esperados:**
- ✅ Anúncio: "Janeiro 2025, aba 1 de 6"
- ✅ Ao trocar: "Exibindo gastos de Dezembro 2024"

---

## 11. RISKS & MITIGATIONS

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Performance com muitas transações | Média | Alto | Implementar paginação/virtualização |
| Componente Tabs não existe | Alta | Médio | Criar usando Ark UI |
| Timezone issues | Baixa | Alto | Usar `date-fns` com TZ support |
| Cache invalidation | Média | Médio | React Query stale-while-revalidate |

---

## 12. FILES TO MODIFY/CREATE

### Backend ✅ COMPLETED
- ✅ `packages/api/src/services/cartao.service.ts` - Added `getConsumoMensalByUsuario`
- ✅ `packages/api/src/routes/cartao.routes.ts` - Added endpoint
- ✅ `packages/api/src/services/cartao.service.spec.ts` - Unit tests (10 tests passing)
- ✅ `packages/api/src/models/transacao.model.ts` - Added database index
- 🔲 `packages/api/test/cartao.integration.spec.ts` - Integration tests (optional)

### Frontend - Hooks
- 📝 `packages/web/src/modules/cartoes/hooks/useConsumoMensal.ts`
- 📝 `packages/web/src/modules/cartoes/hooks/useConsumoMensal.spec.ts`

### Frontend - Componentes
- 📝 `packages/web/src/modules/cartoes/components/MonthTabs.tsx`
- 📝 `packages/web/src/modules/cartoes/components/MonthTabs.spec.tsx`
- 📝 `packages/web/src/modules/cartoes/components/CartaoListMensal.tsx`
- 📝 `packages/web/src/modules/cartoes/components/CartaoTransactionDetails.tsx`
- ✏️ `packages/web/src/pages/CartoesPage.tsx` - Refatorar

### UI Library
- 📝 `packages/ui/src/components/Tabs/*` (se necessário)
- ✏️ `packages/ui/src/components/CartaoCard/*` (estender se necessário)

### Utils
- 📝 `packages/web/src/utils/date.ts` - Helpers de formatação

---

**Legenda:**
- ✏️ Arquivo existente a modificar
- 📝 Arquivo novo a criar

---

## 13. IMPLEMENTATION SUMMARY

### ✅ Completed (2025-10-17)

#### Backend Implementation
**Sprint 1: Backend Foundation - 100% Complete**

1. **Service Layer** - [cartao.service.ts:230-335](../../packages/api/src/services/cartao.service.ts#L230-L335)
   - `getConsumoMensalByUsuario()` fully implemented
   - Supports simple, installment, and recurring transactions
   - Calculates consumption, percentage used, and limit alerts (>80% threshold)
   - Optional transaction details inclusion via `includeTransacoes` parameter

2. **API Route** - [cartao.routes.ts:302](../../packages/api/src/routes/cartao.routes.ts#L302)
   - `GET /api/cartoes/consumo-mensal` endpoint registered
   - Query validation: `mes` (YYYY-MM format) required, `includeTransacoes` optional
   - Proper error handling (400 for invalid input, 401 for auth, 500 for server errors)

3. **Database Optimization** - [transacao.model.ts:305](../../packages/api/src/models/transacao.model.ts#L305)
   - New index: `{ cartaoId: 1, data: 1, status: 1 }`
   - Optimizes monthly aggregation queries

4. **Testing**
   - 10 unit tests in [cartao.service.spec.ts](../../packages/api/src/services/cartao.service.spec.ts)
   - All tests passing ✅
   - Coverage: empty cards, transactions, installments, recurring, limits, alerts, transaction inclusion
   - Test execution time: ~35ms

### 🔨 In Progress

#### Frontend Implementation
**Sprint 2: Frontend - Componentes Base - 0% Complete**

Pending tasks:
- [ ] Create Tabs component using Ark UI (@ark-ui/react v4.4.5)
- [ ] Create date utilities (getLastNMonths, formatMonth)
- [ ] Create useConsumoMensal hook with React Query
- [ ] Create MonthTabs component
- [ ] Create CartaoListMensal component
- [ ] Create CartaoTransactionDetails component
- [ ] Refactor CartoesPage integration

### 📊 Progress Metrics

- **Backend:** 100% ✅
- **Frontend:** 0% 🔲
- **Overall:** 50% (1/2 sprints complete)
- **Tests:** 10/10 backend tests passing
- **Est. Time Remaining:** ~8-12 hours (frontend implementation + testing)

### 🚀 Next Steps

To continue implementation:
1. Create UI Tabs component using Ark UI
2. Implement date utilities
3. Create useConsumoMensal hook
4. Build MonthTabs component with month selector
5. Create CartaoListMensal to display monthly consumption
6. Integrate everything into CartoesPage
7. Add loading states, error handling, and empty states
8. Test accessibility (keyboard navigation, screen readers)
9. Test responsiveness (mobile/desktop)

---

## Progress Summary

### ✅ Completed (Sprint 1 & 2)
- **Backend API** (10 tests, all passing)
  - Monthly consumption calculation service
  - REST endpoint with query parameters
  - Database indexing optimization

- **Frontend Components** (48 tests, all passing)
  - Tabs component with Ark UI
  - Date utilities with date-fns
  - React Query hooks for data fetching
  - MonthTabs, CartaoListMensal, CartaoTransactionDetails
  - Shared TypeScript types

### 🔲 Remaining Work (Sprint 4)
- **Sprint 4: Polish & Testing** (~2-3 hours)
  - E2E tests with Playwright
  - Mobile responsiveness testing & fixes
  - Accessibility audit (keyboard nav, screen readers)
  - Performance optimization
  - User documentation

### 📊 Overall Progress: 75% Complete
- Backend: ✅ 100%
- Frontend Components: ✅ 100%
- Page Integration: ✅ 100%
- Polish & Testing: 🔲 0%

---

## Notes
- Esta feature foi planejada usando os shortcuts QPO (Product Owner), QPLAN (Technical Planning) e QUX (Test Scenarios)
- Seguir TDD: escrever testes antes de implementação ✅
- Garantir cobertura > 80% em código crítico ✅
- Validar acessibilidade com leitores de tela antes de considerar completo 🔲
- **Sprint 1 completed:** 2025-10-17 - Backend foundation
- **Sprint 2 completed:** 2025-10-17 - Frontend components
- **Sprint 3 completed:** 2025-10-17 - CartoesPage integration
- **Next:** Sprint 4 - Polish, testing, and documentation (optional)
