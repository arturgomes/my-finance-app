# Issue #008: Planejamento e Orçamento

**Prioridade:** P1 (MVP Extended)
**Tipo:** Feature
**Estimativa:** 6-8 dias

## Objetivo

Implementar sistema de planejamento financeiro com definição de orçamentos por categoria e acompanhamento.

## Requisitos Funcionais

### Orçamento por Categoria
- Definir limite mensal por categoria
- Visualizar consumo vs. limite
- Alerta quando atingir % do limite (50%, 80%, 100%)
- Histórico de orçamentos

### Metas Financeiras
- Criar meta com valor alvo
- Definir prazo
- Vincular transações à meta (opcional)
- Acompanhar progresso
- Projeção de conclusão

### Projeção de Fluxo de Caixa
- Receitas recorrentes projetadas
- Despesas recorrentes projetadas
- Saldo projetado (próximos 3/6/12 meses)
- Identificar meses com déficit

## Cenários de Teste

### Happy Path - Orçamentos
- ✅ Criar orçamento para categoria
- ✅ Editar limite de orçamento
- ✅ Visualizar consumo atual
- ✅ Receber alerta 80% consumido
- ✅ Receber alerta 100% consumido
- ✅ Visualizar histórico mensal

### Happy Path - Metas
- ✅ Criar meta de economia
- ✅ Vincular transações à meta
- ✅ Visualizar progresso
- ✅ Marcar meta como concluída
- ✅ Projetar data de conclusão

### Happy Path - Projeção
- ✅ Visualizar fluxo de caixa (3 meses)
- ✅ Identificar déficits futuros
- ✅ Incluir receitas recorrentes
- ✅ Incluir despesas recorrentes
- ✅ Considerar parcelas futuras

### Edge Cases
- ⚠️ Orçamento = R$ 0 (categoria bloqueada?)
- ⚠️ Orçamento muito alto (R$ 100k)
- ⚠️ Alterar orçamento no meio do mês
- ⚠️ Meta com prazo já vencido
- ⚠️ Meta sem prazo definido
- ⚠️ Múltiplas metas simultâneas (10+)
- ⚠️ Projeção com 0 receitas recorrentes
- ⚠️ Projeção de 5 anos
- ⚠️ Categoria sem orçamento definido

### Error Conditions
- ❌ Criar orçamento sem categoria
- ❌ Limite negativo
- ❌ Meta sem descrição
- ❌ Valor alvo da meta ≤ 0
- ❌ Data alvo no passado
- ❌ Vincular transação a meta inexistente

### Performance
- 📊 Carregar orçamentos < 300ms
- 📊 Calcular consumo < 200ms
- 📊 Projeção de 12 meses < 500ms
- 📊 Atualizar progresso de meta < 150ms

### UX Considerations
- 💡 Barra de progresso visual
- 💡 Cores indicativas (verde → amarelo → vermelho)
- 💡 Notificações push para alertas
- 💡 Gráfico de evolução da meta
- 💡 Comparação mês a mês
- 💡 Templates de orçamento

## Implementação (TDD)

### 1. Orçamentos Service
```typescript
// src/modules/planning/budgets.service.ts

type Orcamento = {
  id: OrcamentoId;
  categoriaId: CategoriaId;
  limitesMensais: Map<string, number>; // "2024-01" => 1000
  alertas: AlertaOrcamento[];
};

type AlertaOrcamento = {
  percentual: number; // 50, 80, 100
  ativo: boolean;
};

type ConsumoOrcamento = {
  orcamento: Orcamento;
  limiteAtual: number;
  consumido: number;
  percentual: number;
  disponivel: number;
};

function createOrcamento(
  categoriaId: CategoriaId,
  limiteMensal: number
): Promise<Orcamento>;

function updateLimite(
  orcamentoId: OrcamentoId,
  mes: string,
  novoLimite: number
): Promise<Orcamento>;

function getConsumo(
  orcamentoId: OrcamentoId,
  mes: Date
): Promise<ConsumoOrcamento>;

function verificarAlertas(
  orcamentoId: OrcamentoId,
  mes: Date
): Promise<Alerta[]>;
```

### 2. Metas Service
```typescript
// src/modules/planning/goals.service.ts

type CreateMetaInput = {
  descricao: string;
  valorAlvo: number;
  dataInicio: Date;
  dataAlvo: Date;
  categoriaId?: CategoriaId;
};

type ProgressoMeta = {
  meta: Meta;
  valorAtual: number;
  percentual: number;
  faltam: number;
  diasRestantes: number;
  projecaoConclusao?: Date;
};

function createMeta(input: CreateMetaInput): Promise<Meta>;
function updateMeta(id: MetaId, updates: Partial<Meta>): Promise<Meta>;
function vincularTransacao(metaId: MetaId, transacaoId: TransacaoId): Promise<void>;
function getProgresso(metaId: MetaId): Promise<ProgressoMeta>;
function projetarConclusao(metaId: MetaId): Promise<Date | null>;
function marcarConcluida(metaId: MetaId): Promise<void>;
```

### 3. Projeção de Fluxo
```typescript
// src/modules/planning/cashflow.service.ts

type ProjecaoMensal = {
  mes: Date;
  receitasProjetadas: number;
  despesasProjetadas: number;
  saldoProjetado: number;
  deficit: boolean;
};

type ProjecaoFluxo = {
  meses: ProjecaoMensal[];
  totalReceitas: number;
  totalDespesas: number;
  saldoFinal: number;
  mesesDeficit: number;
};

function projetarFluxoCaixa(
  userId: UsuarioId,
  meses: number
): Promise<ProjecaoFluxo>;

function projetarReceitas(userId: UsuarioId, mes: Date): Promise<number>;
function projetarDespesas(userId: UsuarioId, mes: Date): Promise<number>;
function incluirRecorrentes(transacoes: Transacao[], meses: number): Transacao[];
function incluirParcelas(emprestimos: Emprestimo[], dataLimite: Date): Parcela[];
```

### 4. Cálculos
```typescript
// src/modules/planning/planning.calculator.ts

function calcularConsumoCategoria(
  categoriaId: CategoriaId,
  mes: Date
): Promise<number>;

function calcularPercentualConsumo(consumido: number, limite: number): number;

function calcularProjecaoMeta(
  valorAtual: number,
  valorAlvo: number,
  mediaDepositos: number,
  diasRestantes: number
): Date | null;

function identificarMesesDeficit(projecao: ProjecaoMensal[]): Date[];
```

## Critérios de Aceitação

1. CRUD de orçamentos funcional
2. Sistema de alertas implementado
3. CRUD de metas funcional
4. Projeção de fluxo de caixa funcional (3, 6, 12 meses)
5. Visualizações gráficas de progresso
6. Notificações de alertas
7. Testes unitários (>85% coverage)
8. Testes de integração para projeções
9. UI intuitiva e responsiva
10. Performance dentro dos requisitos

## Dependências

- #002 (Modelo de Dados)
- #003 (Autenticação)
- #004 (Transações)
- #005 (Contas e Cartões)
- #006 (Empréstimos)

## Referências

- [PRD.md](../../PRD.md) - Seção 3 (Planejamento Financeiro), Seção 6 (Fluxo de Planejamento Mensal)
- [CLAUDE.md](../../CLAUDE.md) - C-1 (TDD), C-3 (Pure Functions), T-11 (Property Testing)

---

## Status da Implementação

### ✅ Fase 1: Foundation (Concluída - 2025-10-12)

#### Branded Types
- ✅ [packages/api/src/models/types/branded-ids.ts:18](../../packages/api/src/models/types/branded-ids.ts#L18) - Adicionado `OrcamentoId` e helper `asOrcamentoId()`

#### Models
- ✅ [packages/api/src/models/orcamento.model.ts](../../packages/api/src/models/orcamento.model.ts) - Modelo de Orçamento
  - Schema com validação de limite (≥0), mês (1-12), ano (2000-2100)
  - Índice único composto: `{usuarioId, categoriaId, mes, ano}`
  - Índices secundários para queries otimizadas
- ✅ [packages/api/src/models/meta.model.ts](../../packages/api/src/models/meta.model.ts) - Modelo de Meta (já existia)
  - Validação de valores: `valorAlvo > 0`, `valorAtual ≥ 0`
  - Status: `em_andamento | concluida | cancelada`
  - Índices: `{usuarioId, status}`, `{usuarioId, dataAlvo}`
- ✅ [packages/api/src/models/transacao.model.ts:32](../../packages/api/src/models/transacao.model.ts#L32) - Adicionado campo `metaId?: MetaId`
  - Permite vincular transações a metas financeiras

#### Pure Functions - Planning Calculator
✅ [packages/api/src/services/planning.calculator.ts](../../packages/api/src/services/planning.calculator.ts) - **21/21 testes passando**

Funções implementadas:
- `calcularPercentualConsumo(consumo, limite): number` - Calcula % de consumo do orçamento
- `determinarCorAlerta(percentual): CorAlerta` - Define cor do alerta (verde/amarelo/vermelho/vermelho_escuro)
- `calcularProgressoMeta(valorAtual, valorAlvo): number` - Calcula % de progresso da meta (max 100%)
- `projetarDataConclusaoMeta(valorAtual, valorAlvo, mediaDepositos, dataReferencia): Date | null` - Projeta data de conclusão baseada em média de depósitos

Casos de teste:
- ✅ Consumo 0%, 60%, 80%, 100%, 120%
- ✅ Cores de alerta por faixa de percentual
- ✅ Progresso de meta com cap em 100%
- ✅ Projeção com média de depósitos zero retorna null
- ✅ Projeção arredonda meses para cima
- ✅ Meta já atingida retorna dataReferencia

#### Budgets Service
✅ [packages/api/src/services/budgets.service.ts](../../packages/api/src/services/budgets.service.ts) - **22/22 testes passando**

Funções implementadas:
- `createOrcamento(data: CreateOrcamentoDTO): Promise<IOrcamentoDocument>`
- `getOrcamentoById(id: OrcamentoId): Promise<IOrcamentoDocument | null>`
- `getOrcamentosByUser(usuarioId, filters?): Promise<IOrcamentoDocument[]>`
  - Filtros: `mes`, `ano`
  - Ordenação: `ano DESC, mes DESC`
- `updateLimite(id, novoLimite): Promise<IOrcamentoDocument | null>`
  - Permite limite = 0 (pausa de gastos)
  - Rejeita limite < 0
- `deleteOrcamento(id): Promise<boolean>`
- `getConsumo(categoriaId, usuarioId, mes, ano): Promise<number>`
  - Agrega apenas transações `tipo: despesa`, `status: efetivada`
  - Filtra por mês/ano exato

Casos de teste:
- ✅ CRUD completo de orçamentos
- ✅ Validação de mês (1-12), ano (2000-2100)
- ✅ Rejeita limite negativo
- ✅ Permite limite zero (caso de uso válido)
- ✅ Índice único evita duplicatas (categoria/mês/ano/usuário)
- ✅ Cálculo de consumo filtra por tipo/status/data
- ✅ Apenas despesas efetivadas contam no consumo

#### Goals Service
✅ [packages/api/src/services/goals.service.ts](../../packages/api/src/services/goals.service.ts) - **25/25 testes passando**

Funções implementadas:
- `createMeta(data: CreateMetaDTO): Promise<IMetaDocument>`
  - Valida: `dataAlvo >= dataInicio`
- `getMetaById(id): Promise<IMetaDocument | null>`
- `getMetasByUser(usuarioId, filters?): Promise<IMetaDocument[]>`
  - Filtros: `status`
  - Ordenação: `dataAlvo ASC`
- `updateMeta(id, data): Promise<IMetaDocument | null>`
- `deleteMeta(id): Promise<boolean>`
- `linkTransacao(metaId, transacaoId): Promise<IMetaDocument | null>`
  - Atualiza `metaId` na transação
  - Incrementa `valorAtual` da meta
  - Auto-completa meta quando `valorAtual >= valorAlvo`
  - Define `dataConclusao` automaticamente
- `unlinkTransacao(metaId, transacaoId): Promise<IMetaDocument | null>`
  - Remove `metaId` da transação
  - Decrementa `valorAtual` da meta (min 0)
  - Reverte status de `concluida` para `em_andamento` se necessário
  - Remove `dataConclusao` se meta volta para incompleta
- `getProgresso(metaId): Promise<ProgressoMeta | null>`
  - Retorna: `{percentual, valorAtual, valorAlvo, valorRestante}`
- `projetarConclusao(metaId, dataReferencia?): Promise<Date | null>`
  - Calcula média de depósitos vinculados
  - Usa `projetarDataConclusaoMeta()` do calculator
  - Retorna null se sem transações vinculadas

Casos de teste:
- ✅ CRUD completo de metas
- ✅ Validação de valores (valorAlvo > 0, dataAlvo > dataInicio)
- ✅ Link/unlink de transações atualiza valorAtual
- ✅ Auto-conclusão quando meta atinge target
- ✅ Reversão de conclusão ao desvincular transações
- ✅ Cálculo de progresso (0-100%)
- ✅ Projeção baseada em média de depósitos
- ✅ Filtros por status (em_andamento, concluida, cancelada)

### 🔄 Fase 2: Cash Flow & Alerts (Pendente)

**Próximos passos:**

1. **Cash Flow Service** - `packages/api/src/services/cashflow.service.ts`
   - [ ] `projetarFluxoCaixa(usuarioId, meses): Promise<ProjecaoFluxo>`
   - [ ] `detectarRecorrentes(usuarioId): Promise<Transacao[]>` - Machine learning patterns
   - [ ] `incluirParcelas(usuarioId, dataLimite): Promise<Parcela[]>` - De empréstimos
   - [ ] `incluirBoletos(usuarioId, dataLimite): Promise<Boleto[]>` - Boletos pendentes

2. **Budget Alerts Extension** - `packages/api/src/services/alerts.service.ts`
   - [ ] Adicionar tipos: `orcamento_50 | orcamento_80 | orcamento_100`
   - [ ] `verificarOrcamentosExcedidos(usuarioId): Promise<Alerta[]>`
   - [ ] Job diário para verificar todos os orçamentos

3. **Goal Alerts Extension**
   - [ ] Adicionar tipo: `meta_atraso`
   - [ ] `verificarMetasAtrasadas(usuarioId): Promise<Alerta[]>`
   - [ ] Alerta quando `dataAlvo` passou e meta não concluída

### 🔄 Fase 3: API Routes (Pendente)

**Endpoints a criar:**

```
POST   /api/budgets           - Criar orçamento
GET    /api/budgets           - Listar orçamentos (filtros: mes, ano)
GET    /api/budgets/:id       - Detalhes de orçamento
PUT    /api/budgets/:id       - Atualizar limite
DELETE /api/budgets/:id       - Deletar orçamento
GET    /api/budgets/:id/consumption - Consumo + percentual + cor

POST   /api/goals             - Criar meta
GET    /api/goals             - Listar metas (filtros: status)
GET    /api/goals/:id         - Detalhes de meta
PUT    /api/goals/:id         - Atualizar meta
DELETE /api/goals/:id         - Deletar meta
POST   /api/goals/:id/link/:transacaoId - Vincular transação
DELETE /api/goals/:id/link/:transacaoId - Desvincular transação
GET    /api/goals/:id/progress - Progresso + projeção

GET    /api/cashflow?months=3 - Projeção de fluxo de caixa
```

### 🔄 Fase 4: Integration Tests (Pendente)

**Testes a criar em `packages/api/test/`:**

- [ ] `budgets.routes.spec.ts` - Testes E2E de orçamentos
- [ ] `goals.routes.spec.ts` - Testes E2E de metas
- [ ] `cashflow.routes.spec.ts` - Testes E2E de projeções
- [ ] Validação de autenticação (JWT)
- [ ] Isolamento entre usuários
- [ ] Performance requirements

### 🔄 Fase 5: Frontend Implementation (Planejado)

#### 5.1. Estrutura de Módulo

**Diretório:** `packages/web/src/modules/planning/`

```
planning/
├── hooks/
│   ├── useBudgets.ts          # React Query hooks para orçamentos
│   └── useGoals.ts            # React Query hooks para metas
├── components/
│   ├── BudgetForm.tsx         # Formulário criar/editar orçamento
│   ├── BudgetCard.tsx         # Card de orçamento com barra de progresso
│   ├── BudgetList.tsx         # Lista de orçamentos
│   ├── BudgetProgressBar.tsx  # Barra visual de consumo
│   ├── GoalForm.tsx           # Formulário criar/editar meta
│   ├── GoalCard.tsx           # Card de meta com progresso
│   ├── GoalList.tsx           # Lista de metas
│   └── GoalProgressChart.tsx  # Gráfico de evolução da meta
└── index.ts                   # Barrel exports
```

#### 5.2. Custom Hooks (API Integration)

**useBudgets.ts** - Segue padrão de [useTransactions.ts](../../packages/web/src/modules/transactions/hooks/useTransactions.ts)

Hooks a implementar:
- `useBudgets(filters?: {mes?: number, ano?: number})` - Lista orçamentos com filtros
- `useBudget(id: string)` - Busca orçamento único
- `useCreateBudget()` - Mutation para criar
- `useUpdateBudget()` - Mutation para atualizar limite
- `useDeleteBudget()` - Mutation para deletar
- `useBudgetConsumption(orcamentoId: string)` - Busca consumo + percentual

**useGoals.ts**

Hooks a implementar:
- `useGoals(filters?: {status?: string})` - Lista metas com filtros
- `useGoal(id: string)` - Busca meta única
- `useCreateGoal()` - Mutation para criar
- `useUpdateGoal()` - Mutation para atualizar
- `useDeleteGoal()` - Mutation para deletar
- `useLinkTransaction(metaId: string, transacaoId: string)` - Vincular transação
- `useUnlinkTransaction(metaId: string, transacaoId: string)` - Desvincular transação
- `useGoalProgress(metaId: string)` - Busca progresso + projeção

**Padrão de implementação:**
```typescript
// API request helper
async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('auth_token');

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erro na requisição');
  }

  return response.json();
}

// Query example
export function useBudgets(filters?: {mes?: number, ano?: number}) {
  const queryParams = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, String(value));
      }
    });
  }

  const queryString = queryParams.toString();
  const endpoint = `/budgets${queryString ? `?${queryString}` : ''}`;

  return useQuery({
    queryKey: ['budgets', filters],
    queryFn: () => apiRequest<ListBudgetsResponse>(endpoint),
  });
}

// Mutation example
export function useCreateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBudgetRequest) =>
      apiRequest<CreateBudgetResponse>('/budgets', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
}
```

#### 5.3. Componentes de Formulário

**BudgetForm.tsx** - Segue padrão de [EmprestimoForm.tsx](../../packages/web/src/modules/emprestimos/components/EmprestimoForm.tsx)

Campos:
- **Categoria** (select): Lista de categorias ativas via `useCategorias()`
- **Mês** (select): 1-12
- **Ano** (number input): 2000-2100
- **Limite** (number input): min=0, step=0.01, formatação BRL
- **Alertas** (checkboxes): 50%, 80%, 100%

Comportamento:
- Validação nativa HTML (required, min, max)
- Loading state durante submit
- Error handling com mensagem amigável
- Separação em sub-componentes: `BudgetFields`, `FormActions`

**GoalForm.tsx**

Campos:
- **Descrição** (text): minLength=2, maxLength=200
- **Valor Alvo** (number): min=0.01, formatação BRL
- **Data Início** (date): default=hoje
- **Data Alvo** (date): validação frontend: deve ser > dataInicio
- **Categoria** (select opcional): Lista de categorias ativas
- **Observações** (textarea): maxLength=500

#### 5.4. Componentes de Visualização

**BudgetCard.tsx**

Layout:
```
┌──────────────────────────────────┐
│ 🏷️ Alimentação     [Editar] [X] │
│ Novembro/2025                    │
├──────────────────────────────────┤
│ ████████░░░░░░░░░░░░ 60%         │
│ R$ 900,00 / R$ 1.500,00          │
│ [Badge: 60% consumido] 🟡        │
└──────────────────────────────────┘
```

Props:
- `orcamento`: Dados do orçamento
- `consumo`: Valor consumido
- `percentual`: % calculado
- `cor`: verde | amarelo | vermelho | vermelho_escuro
- `onEdit`: Callback para edição
- `onDelete`: Callback para deleção

**BudgetProgressBar.tsx** - Componente reutilizável

```typescript
type BudgetProgressBarProps = {
  percentual: number;
  cor: 'verde' | 'amarelo' | 'vermelho' | 'vermelho_escuro';
  label?: string;
};

// Mapeamento de cores Tailwind
const COLOR_MAP = {
  verde: 'bg-green-500',
  amarelo: 'bg-yellow-500',
  vermelho: 'bg-red-500',
  vermelho_escuro: 'bg-red-700',
};
```

**GoalCard.tsx**

Layout:
```
┌──────────────────────────────────┐
│ 🎯 Viagem Europa  [Editar] [X]   │
│ Em andamento                     │
├──────────────────────────────────┤
│ ████████████░░░░░░░░ 67%         │
│ R$ 10.000,00 de R$ 15.000,00     │
│                                  │
│ 📅 Data alvo: 31/12/2025         │
│ ⏳ 75 dias restantes             │
│ 📊 Projeção: 15/12/2025          │
│ ✅ No prazo                      │
└──────────────────────────────────┘
```

Props:
- `meta`: Dados da meta
- `progresso`: { percentual, valorAtual, valorAlvo, projecaoConclusao }
- `onEdit`: Callback
- `onDelete`: Callback
- `onLinkTransaction`: Callback (futuro)

#### 5.5. Page Principal

**PlanejamentoPage.tsx** - Nova page em `packages/web/src/pages/`

Layout com tabs:
```
┌─────────────────────────────────────┐
│ Planejamento                        │
├─────────────────────────────────────┤
│ [Orçamentos] [Metas]                │
├─────────────────────────────────────┤
│ Content Area                        │
│ - Tab Orçamentos: BudgetList       │
│ - Tab Metas: GoalList              │
└─────────────────────────────────────┘
```

**Tab Orçamentos:**
- Filtros: Select de Mês, Select de Ano
- Botão: "+ Novo Orçamento" → Abre Sheet com BudgetForm
- Grid responsivo: BudgetCards
- Loading skeleton durante fetch
- Empty state: "Nenhum orçamento cadastrado"

**Tab Metas:**
- Filtros: Select de Status (todas | em_andamento | concluídas | canceladas)
- Botão: "+ Nova Meta" → Abre Sheet com GoalForm
- Lista: GoalCards ordenados por dataAlvo
- Loading skeleton
- Empty state: "Nenhuma meta cadastrada"

#### 5.6. Integração com TransactionForm

**Modificar:** [TransactionForm.tsx](../../packages/web/src/modules/transactions/components/TransactionForm.tsx)

Adicionar campo:
```typescript
<Select
  label="Meta (opcional)"
  value={formData.metaId}
  onChange={(e) => handleFieldChange('metaId', e.target.value)}
>
  <option value="">Nenhuma</option>
  {metasAtivas.map((meta) => (
    <option key={meta._id} value={meta._id}>
      {meta.descricao} ({meta.percentual}% concluído)
    </option>
  ))}
</Select>
```

Regras:
- Exibir apenas metas com `status: em_andamento`
- Se transação é receita, mostrar todas as metas
- Se transação é despesa, filtrar metas de economia (opcional - depende do design)

#### 5.7. Integração com Dashboard

**Modificar:** [DashboardPage.tsx](../../packages/web/src/pages/DashboardPage.tsx)

Adicionar widgets:

**1. Alertas de Orçamento** (já existe estrutura `AlertasWidget`)
```typescript
// Fetch orçamentos com consumo >80%
const { data: budgetsAlerts } = useBudgetsAlerts();

// Adicionar ao array de alertas
alertas.push({
  tipo: 'orcamento_80',
  severidade: percentual >= 100 ? 'critica' : 'alta',
  mensagem: `Orçamento ${categoria} atingiu ${percentual}%`,
});
```

**2. Widget "Metas em Progresso"**
```typescript
function MetasProximasWidget({ metas }: { metas: Meta[] }) {
  const metasTop3 = metas
    .filter(m => m.status === 'em_andamento')
    .sort((a, b) => new Date(a.dataAlvo).getTime() - new Date(b.dataAlvo).getTime())
    .slice(0, 3);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Metas em Progresso</CardTitle>
        <CardDescription>Próximas a vencer</CardDescription>
      </CardHeader>
      <CardContent>
        {metasTop3.map((meta) => (
          <div key={meta._id} className="flex justify-between items-center mb-3">
            <div>
              <p className="font-medium">{meta.descricao}</p>
              <p className="text-sm text-gray-500">
                Vence em {calcularDiasRestantes(meta.dataAlvo)} dias
              </p>
            </div>
            <span className="text-sm font-semibold">{meta.percentual}%</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
```

**3. Gráfico de Orçamentos** (futuro - não MVP)
- Chart library: `recharts` ou CSS puro
- Barra horizontal comparando consumo vs limite para top 5 categorias

#### 5.8. Navegação e Rotas

**Modificar:**

**routes.ts** - [lib/constants/routes.ts](../../packages/web/src/lib/constants/routes.ts)
```typescript
export const ROUTES = {
  // ... existing routes
  PLANNING: '/planejamento',
} as const;
```

**router.tsx** - [app/router.tsx](../../packages/web/src/app/router.tsx)
```typescript
import { PlanejamentoPage } from '../pages/PlanejamentoPage';

// Add route
{
  path: ROUTES.PLANNING,
  element: (
    <ProtectedRoute>
      <PlanejamentoPage />
    </ProtectedRoute>
  ),
}
```

**Sidebar.tsx** - [shared/components/layout/Sidebar.tsx](../../packages/web/src/shared/components/layout/Sidebar.tsx)
```typescript
import { Target } from 'lucide-react'; // Ícone de alvo

const NAV_ITEMS: NavItem[] = [
  // ... existing items
  { path: '/planejamento', label: 'Planejamento', icon: Target },
];
```

#### 5.9. Dependências e Bibliotecas

**Já disponíveis:**
- ✅ `@tanstack/react-query` - State management
- ✅ `lucide-react` - Ícones
- ✅ `tailwindcss` - Styling
- ✅ Componentes UI: Button, Input, Select, Card, Sheet

**A adicionar (opcional):**
- `recharts` - Para gráficos de evolução (Fase 6+)
- `date-fns` - Para manipulação de datas (se necessário)

#### 5.10. Conformidade com Padrões do Projeto

✅ **O-2**: Organização por feature (`modules/planning/`)
✅ **C-3**: Componentes funcionais com hooks
✅ **C-4**: Sub-componentes composáveis (Fields, Actions, Widgets)
✅ **C-9**: Early returns em renders condicionais
✅ **BP-4**: Reutiliza padrões existentes (hooks, forms, cards)
✅ **T-1**: Testes colocados ao lado dos componentes (`.spec.tsx`)

#### 5.11. Checklist de Implementação

**Fase 5.1 - Hooks (2 dias)**
- [ ] Criar `useBudgets.ts` com todos os hooks
- [ ] Criar `useGoals.ts` com todos os hooks
- [ ] Testar integração com API (mock inicial se necessário)

**Fase 5.2 - Formulários (1 dia)**
- [ ] Implementar `BudgetForm.tsx`
- [ ] Implementar `GoalForm.tsx`
- [ ] Validação frontend completa

**Fase 5.3 - Visualização (2 dias)**
- [ ] Implementar `BudgetCard.tsx` + `BudgetProgressBar.tsx`
- [ ] Implementar `BudgetList.tsx`
- [ ] Implementar `GoalCard.tsx`
- [ ] Implementar `GoalList.tsx`

**Fase 5.4 - Page Principal (1 dia)**
- [ ] Implementar `PlanejamentoPage.tsx` com tabs
- [ ] Integrar filtros e listagens
- [ ] Adicionar rotas e navegação

**Fase 5.5 - Integrações (1 dia)**
- [ ] Modificar `TransactionForm.tsx` (adicionar select de Meta)
- [ ] Adicionar widgets em `DashboardPage.tsx`
- [ ] Testes manuais de fluxo completo

**Estimativa total:** 7 dias

#### 5.12. Cenários de Teste UX - Prioridades

**Priority 1: Happy Path Flows** (10 cenários)
1. Criar orçamento para categoria existente
2. Visualizar consumo atualizado em tempo real
3. Receber alerta visual ao atingir 80%
4. Editar limite de orçamento
5. Visualizar histórico mensal de orçamentos
6. Criar meta de economia
7. Vincular transações manualmente a meta
8. Visualizar projeção de conclusão
9. Auto-completar meta ao atingir valor alvo
10. Desvincular transação de meta

**Priority 2: Edge Cases** (8 cenários)
11. Criar orçamento com limite R$ 0
12. Orçamento muito alto (R$ 100.000,00)
13. Alterar orçamento no meio do mês
14. Meta com prazo já vencido ao criar
15. Meta sem prazo definido (data alvo null)
16. Múltiplas metas simultâneas (10+ metas ativas)
17. Orçamento para categoria sem transações
18. Meta com transações de meses diferentes

**Priority 3: Error Conditions** (7 cenários)
19. Criar orçamento sem categoria
20. Limite negativo
21. Meta sem descrição
22. Valor alvo da meta ≤ 0
23. Data alvo no passado
24. Vincular transação a meta inexistente
25. Deletar orçamento com consumo ativo

**Priority 4: Performance Requirements** (4 cenários)
26. Carregar lista de orçamentos < 300ms
27. Calcular consumo em tempo real < 200ms
28. Carregar progresso de meta < 150ms
29. Filtrar orçamentos por mês/ano < 100ms

**Priority 5: UX Considerations** (6 cenários)
30. Barra de progresso visual responsiva
31. Cores indicativas por faixa de consumo (verde/amarelo/vermelho)
32. Notificações de alertas (futuro - não MVP)
33. Gráfico de evolução de meta (circular/barra)
34. Comparação mês a mês de orçamentos
35. Templates de orçamento (futuro)

**Priority 6: Integration with Other Features** (3 cenários)
36. Meta aparece no select de TransactionForm
37. Dashboard mostra alertas de orçamento
38. Dashboard mostra top 3 metas próximas de vencer

**Priority 7: Security & Authorization** (2 cenários)
39. Isolamento de usuários em orçamentos
40. JWT inválido ao buscar metas

**Total:** 40 cenários de teste priorizados

### Métricas Atuais

- **Testes unitários:** 68 testes passando (21 calculator + 22 budgets + 25 goals)
- **Cobertura:** >85% nos serviços implementados
- **Performance:** Todos os testes executam em <11s total
- **Código limpo:** Biome check passing, sem warnings (exceto complexidade do transacao.model transform)

### Conformidade com CLAUDE.md

✅ **BP-1**: Approach confirmado antes de implementação
✅ **C-1**: TDD rigoroso - testes escritos antes de implementação
✅ **C-3**: Pure functions em `planning.calculator.ts`
✅ **C-4**: Funções composáveis com responsabilidade única
✅ **C-5**: Branded types (`OrcamentoId`)
✅ **C-9**: Early returns para reduzir nesting
✅ **T-1**: Testes colocados ao lado dos serviços (`.spec.ts`)
✅ **T-5**: Inputs parametrizados, sem magic numbers
✅ **T-8**: Asserções fortes (`toBe`, `toEqual`, não `toBeTruthy`)
✅ **T-10**: Todos os testes verificam comportamentos que podem falhar
✅ **D-3**: Uso de transações não aplicável (operações atômicas do Mongoose)
✅ **G-1**: Biome check passing
