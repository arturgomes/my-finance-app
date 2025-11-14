# Feature #030: Dashboard Analytics & Financial Insights

**Prioridade:** P0 (Core Enhancement)
**Tipo:** Feature/Analytics
**Estimativa:** 12-15 dias
**Status:** 🔄 IN PROGRESS
**Data Início:** 2025-10-17
**Última Atualização:** 2025-10-17

---

## 📊 1. VISÃO GERAL (QPO)

### Objetivo

Transformar o dashboard atual em um hub completo de análise financeira com visualizações avançadas, rankings de gastos, metas por categoria, evolução de dívidas e indicadores de variação de gastos mensais/anuais.

### Valor de Negócio

- **Aumenta engajamento:** Usuários consultam dashboard diariamente para insights
- **Melhora tomada de decisão:** Dados visuais facilitam identificação de padrões
- **Reduz tempo de análise:** Dashboard completo elimina necessidade de ferramentas externas
- **Diferencial competitivo:** Analytics comparável a apps premium

**KPIs:**
- 85% dos usuários ativos visualizam dashboard semanalmente
- Tempo médio de sessão no dashboard > 3 minutos
- 60% dos usuários criam metas de gastos em 30 dias
- 40% de redução em gastos impulsivos (mensurado via categorias)

### Personas-Alvo

- **Analista Financeiro Pessoal:** Quer gráficos detalhados e comparações temporais
- **Controlador de Orçamento:** Precisa rastrear gastos por categoria e metas
- **Redutor de Dívidas:** Acompanha evolução de empréstimos e tendências

### Priority Level: P0 (Critical Enhancement)

---

## 2. HISTÓRIAS DE USUÁRIO (QPO)

### Histórias Principais

**US-1: Resumo de Contas Financeiras**
> Como **usuário**, quero ver um resumo consolidado de todas minhas contas (saldo total, quantidade, variação percentual) para que eu entenda rapidamente minha posição financeira atual.

**US-2: Status de Empréstimos**
> Como **usuário com dívidas**, quero ver informações agregadas de empréstimos (dívida total, número de empréstimos ativos, próximo pagamento) para que eu monitore minhas obrigações.

**US-3: Ranking de Gastos por Categoria**
> Como **usuário consciente de gastos**, quero ver um ranking das top 10 categorias onde mais gasto mensalmente, para que eu identifique oportunidades de economia.

**US-4: Tendências de Gastos Anuais**
> Como **planejador financeiro**, quero visualizar gráficos de gastos mensais ao longo do ano, para que eu entenda padrões sazonais e tendências de longo prazo.

**US-5: Metas de Gastos por Categoria**
> Como **usuário disciplinado**, quero definir metas de gastos por categoria e ver progresso visual, para que eu me mantenha dentro dos limites estabelecidos.

**US-6: Evolução de Dívidas**
> Como **usuário reduzindo dívidas**, quero ver um gráfico de evolução do saldo devedor ao longo do tempo, para que eu acompanhe meu progresso rumo à quitação.

**US-7: Variação Percentual de Gastos**
> Como **analista de tendências**, quero ver indicadores de variação percentual (mês a mês, ano a ano) para que eu saiba se meus gastos estão aumentando ou diminuindo.

**US-8: Gráficos Mensais Interativos**
> Como **visualizador de dados**, quero gráficos de barras/linhas com hover tooltips, para que eu veja detalhes exatos de cada período.

**US-9: Comparação Anual de Categorias**
> Como **usuário analítico**, quero comparar gastos de categorias específicas entre anos diferentes, para que eu identifique melhorias ou pioras.

### Casos Extremos

**US-10: Dashboard com Dados Parciais**
> Como **novo usuário** com apenas 1 mês de histórico, quero ver mensagens explicativas em gráficos anuais, para que eu não fique confuso com visualizações incompletas.

**US-11: Dashboard sem Empréstimos**
> Como **usuário sem dívidas**, não devo ver widgets vazios de empréstimos, para que meu dashboard seja limpo e relevante.

**US-12: Filtros de Data Dinâmicos**
> Como **usuário explorando histórico**, quero filtrar gráficos por períodos customizados (últimos 3 meses, 6 meses, 1 ano), para que eu analise janelas de tempo específicas.

---

## 3. CRITÉRIOS DE ACEITAÇÃO (QPO)

### CA-1: Resumo de Contas (US-1)
- **Dado** usuário tem 3 contas ativas com saldo total R$ 5.000
- **Quando** dashboard carrega
- **Então** widget exibe "R$ 5.000,00", "3 contas"
- **E** mostra variação percentual com ícone colorido (verde ↑ 5%, vermelho ↓ 3%)

### CA-2: Resumo de Empréstimos (US-2)
- **Dado** usuário tem 2 empréstimos ativos totalizando R$ 10.000
- **Quando** visualizando seção de empréstimos
- **Então** exibe "R$ 10.000,00 devidos", "2 empréstimos ativos"
- **E** mostra próximo pagamento (data e valor)

### CA-3: Ranking de Categorias (US-3)
- **Dado** usuário gastou R$ 2.000 em "Alimentação", R$ 1.500 em "Transporte", etc.
- **Quando** visualizando ranking mensal
- **Então** lista top 10 categorias ordenadas por valor decrescente
- **E** cada item mostra categoria, valor, percentual do total

### CA-4: Gráficos de Tendências Anuais (US-4)
- **Dado** usuário tem ≥3 meses de transações
- **Quando** visualizando gráfico de tendências
- **Então** renderiza gráfico de barras/linhas com meses no eixo X
- **E** hover em ponto exibe tooltip com valor exato e detalhamento

### CA-5: Metas de Gastos (US-5)
- **Dado** usuário definiu meta de R$ 500 para "Lazer" e gastou R$ 350
- **Quando** visualizando widget de metas
- **Então** exibe barra de progresso 70% preenchida (verde)
- **E** mostra "R$ 350 / R$ 500" com "R$ 150 restantes"

### CA-6: Evolução de Dívidas (US-6)
- **Dado** usuário tem histórico de empréstimos ≥3 meses
- **Quando** visualizando gráfico de evolução
- **Então** renderiza linha com saldo devedor ao longo do tempo
- **E** indica tendência (↓ decrescente com % de redução)

### CA-7: Indicadores de Variação (US-7)
- **Dado** mês atual com R$ 3.500 gastos vs R$ 3.000 no mês anterior
- **Quando** visualizando indicador MoM (month-over-month)
- **Então** exibe "+16,7%" em vermelho com ícone ↑
- **E** tooltip explica "Gastos aumentaram R$ 500 em relação ao mês anterior"

### CA-8: Gráficos Mensais (US-8)
- **Dado** usuário tem 12 meses de histórico
- **Quando** renderizando gráfico mensal
- **Então** exibe 12 barras/pontos (um por mês)
- **E** hover em barra mostra tooltip com mês, valor total, breakdown por tipo (receitas/despesas)

### CA-9: Comparação Anual (US-9)
- **Dado** usuário tem dados de 2024 e 2025
- **Quando** selecionando categoria "Transporte" para comparação
- **Então** gráfico exibe duas linhas (2024 vs 2025)
- **E** legenda diferencia anos por cor

### CA-10: Performance
- **Dado** usuário tem <10.000 transações
- **Quando** dashboard carrega
- **Então** todos widgets renderizam em <2 segundos
- **E** gráficos interativos respondem a hover em <100ms

### CA-11: Estados Vazios (US-10, US-11)
- **Dado** usuário novo sem transações
- **Quando** visualizando dashboard
- **Então** exibe estado vazio amigável com CTA "Adicione sua primeira transação"
- **E** oculta widgets de empréstimos se não houver empréstimos

### CA-12: Filtros de Data (US-12)
- **Dado** usuário seleciona "Últimos 3 meses" no filtro de data
- **Quando** filtro é aplicado
- **Então** todos gráficos atualizam em <500ms
- **E** dados exibidos correspondem exatamente ao período selecionado

---

## 4. DEPENDÊNCIAS E RESTRIÇÕES (QPO)

### Dependências Técnicas
- **MongoDB:** Aggregation pipelines para cálculos eficientes
- **React:** Componentes funcionais com hooks
- **Biblioteca de gráficos:** **Recharts** (recomendado - ver seção 13)
- **Date library:** `date-fns` (já em uso no projeto)
- **API existente:** Endpoints de transações, contas, empréstimos

### Dependências de Features
- Sistema de autenticação funcional ✅
- Modelo de transações com categorias ✅
- Modelo de contas ✅
- Modelo de empréstimos ✅
- **Sistema de Metas:** Requer modelo `Meta` funcional (⚠️ verificar status)

### Restrições
- Dashboard não deve impactar performance de outras páginas
- Cálculos devem ser server-side (não sobrecarregar frontend)
- Gráficos limitados a 365 pontos máximos (evitar renderização pesada)
- Dados históricos limitados a 24 meses (performance)
- Mobile: Gráficos devem ser responsivos e touch-friendly

### Segurança/Compliance
- Dados financeiros visíveis apenas ao usuário autenticado
- Agregações devem validar `usuarioId` em todas queries
- Logs de acesso ao dashboard (audit trail opcional)
- Nenhuma PII em cache de navegador (dados sensíveis)

---

## 5. FORA DO ESCOPO (QPO)

❌ **NÃO incluído nesta feature:**
- Inteligência artificial/ML para previsões de gastos
- Comparação com benchmarks de outros usuários
- Alertas automáticos de anomalias (e.g., gasto atípico)
- Exportação de gráficos para PDF/PNG
- Dashboards customizáveis drag-and-drop
- Atualização em tempo real via WebSocket
- Integração com bancos para importação automática
- Suporte a múltiplas moedas
- Modo de apresentação (slideshow)
- Compartilhamento de relatórios

---

## 6. MÉTRICAS DE SUCESSO (QPO)

### KPIs Quantificáveis
1. **Engajamento:** 85% dos usuários ativos visualizam dashboard ≥1x por semana
2. **Tempo de sessão:** Média de 3+ minutos no dashboard
3. **Adoção de metas:** 60% dos usuários criam ≥1 meta em 30 dias
4. **Retenção:** 70% dos usuários retornam ao dashboard após 7 dias
5. **Redução de gastos:** 40% dos usuários reportam economia após usar analytics

### Mudanças Esperadas no Comportamento
- Usuários consultam dashboard antes de grandes compras
- Usuários ajustam gastos baseado em rankings de categorias
- Usuários definem e monitoram metas proativamente
- Usuários compartilham progresso de redução de dívidas

---

## 7. CONSIDERAÇÕES TÉCNICAS (QPO)

### Pacotes Afetados
- **packages/api/src/analytics/** - Novo módulo de agregações
- **packages/web/src/modules/dashboard/** - Componentes de UI
- **packages/api-schema/** - Contratos de API para analytics
- **packages/shared/** - Utilitários de cálculo (se reutilizados ≥2 vezes)

### Mudanças no Schema do Banco
**Nenhuma alteração necessária** - Usa coleções existentes com agregações

### Agregações MongoDB Necessárias
1. **Resumo de Contas:** `db.contas.aggregate([{$match}, {$group}])`
2. **Resumo de Empréstimos:** `db.emprestimos.aggregate([{$match}, {$group}])`
3. **Ranking de Categorias:** `db.transacoes.aggregate([{$match}, {$group}, {$sort}])`
4. **Tendências Mensais:** `db.transacoes.aggregate([{$match}, {$group by month}])`
5. **Evolução de Dívidas:** `db.emprestimos.aggregate([{$match}, {$project}])`
6. **Progresso de Metas:** `db.transacoes.aggregate([{$match categoriaId}, {$sum}])`

### Contratos de API
```typescript
GET /api/analytics/accounts-summary
→ { totalBalance: number, accountCount: number, changePercent: number }

GET /api/analytics/loans-summary
→ { totalDebt: number, loanCount: number, nextPayment: { date, amount } }

GET /api/analytics/category-rankings?month=YYYY-MM
→ [ { categoria, valor, percentual } ]

GET /api/analytics/spending-trends?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
→ [ { month: string, receitas: number, despesas: number } ]

GET /api/analytics/debt-evolution?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
→ [ { date: string, totalDebt: number } ]

GET /api/analytics/budget-goals?month=YYYY-MM
→ [ { categoria, orcamento, gasto, percentual, status } ]

GET /api/analytics/spending-changes?period=monthly|yearly
→ { monthOverMonth: number, yearOverYear: number }
```

### Integrações de Terceiros

#### ✅ **Recharts** (Recomendado)
- **Stars:** 24.8K+ GitHub
- **TypeScript:** First-class support
- **Bundle size:** ~400KB (moderate)
- **Pros:** API simples, componentes React nativos, docs excelentes
- **Cons:** Menos flexível que Visx
- **Melhor para:** Projeto atual (simplicidade + velocidade)

#### Alternative: **Visx** (Airbnb)
- **Pros:** Máxima customização, performance com datasets grandes
- **Cons:** Curva de aprendizado maior, API mais complexa
- **Melhor para:** Visualizações altamente customizadas

#### Alternative: **Tremor**
- **Pros:** Dashboard completo out-of-the-box, usa Tailwind CSS
- **Cons:** Menos controle fino, mais opinado
- **Melhor para:** Protótipos rápidos

**Decisão:** Usar **Recharts** (balança simplicidade + qualidade para escopo atual)

---

## 8. REQUISITOS DE UI/UX (QPO)

### Fluxos de Usuário Principais

**Fluxo 1: Consulta Rápida**
1. Usuário faz login → Dashboard carrega → Vê cards de resumo no topo → Identifica insights principais em <10 segundos

**Fluxo 2: Análise Profunda**
1. Usuário visualiza ranking de gastos → Identifica categoria alta → Clica para ver transações detalhadas → Ajusta comportamento

**Fluxo 3: Definição de Metas**
1. Usuário vê gastos altos em "Lazer" → Clica em "Definir Meta" → Define orçamento R$ 500 → Acompanha progresso mensalmente

**Fluxo 4: Exploração Temporal**
1. Usuário abre filtro de data → Seleciona "Últimos 6 meses" → Gráficos atualizam → Identifica sazonalidade

### Layout Desktop (≥1024px)
```
┌─────────────────────────────────────────────────────────┐
│  💰 Dashboard Financeiro                  [Filtro Data] │
├───────────────┬───────────────┬───────────────┬─────────┤
│ Contas        │ Empréstimos   │ Variação MoM  │ Variação│
│ R$ 5.000      │ R$ 10.000     │ +5,2% 🔴      │ YoY     │
│ 3 contas      │ 2 ativos      │               │ -2,1% 🟢│
├───────────────────────────────────────────────┴─────────┤
│ 📊 Tendências de Gastos (12 meses)                      │
│ [Gráfico de barras/linhas com hover]                    │
├───────────────────────────┬──────────────────────────────┤
│ 🏆 Top 10 Categorias      │ 🎯 Metas de Gastos           │
│ 1. Alimentação  R$ 2.000  │ Lazer:      [=====>   ] 70%  │
│ 2. Transporte   R$ 1.500  │ Alimentação:[========>] 90%  │
│ ...                       │ ...                          │
├───────────────────────────┴──────────────────────────────┤
│ 📉 Evolução de Dívidas                                   │
│ [Gráfico de área com tendência decrescente]             │
└──────────────────────────────────────────────────────────┘
```

### Layout Mobile (<768px)
```
┌─────────────────────────┐
│ 💰 Dashboard            │
│ [≡ Filtro]              │
├─────────────────────────┤
│ Contas: R$ 5.000 (+5%)  │
├─────────────────────────┤
│ Empréstimos: R$ 10.000  │
├─────────────────────────┤
│ Variação MoM: +5,2% 🔴  │
├─────────────────────────┤
│ 📊 Tendências (scroll→) │
│ [Gráfico compacto]      │
├─────────────────────��───┤
│ 🏆 Top Categorias       │
│ [Lista expandível]      │
├─────────────────────────┤
│ 🎯 Metas [Ver todas]    │
│ Lazer: 70% [=====>   ]  │
├─────────────────────────┤
│ 📉 Dívidas [Expandir]   │
└─────────────────────────┘
```

### Acessibilidade
- ARIA labels em todos os gráficos (`role="img"`, `aria-label="Gráfico de tendências de gastos"`)
- Tabelas de dados alternativas para screen readers
- Cores não são única forma de comunicar informação (usar ícones + texto)
- Contraste mínimo 4.5:1 (WCAG AA)
- Navegação por teclado funcional (Tab, Enter, Arrows)
- Focus indicators visíveis

---

## 9. CENÁRIOS DE TESTE (QUX)

### Prioridade 1: Happy Path Flows

#### HP-1: Dashboard Completo (Dados Ricos)
**Dado:** Usuário tem 12 meses de transações, 3 contas, 2 empréstimos, 5 metas
**Quando:** Acessa `/dashboard`
**Então:**
- Resumo de contas exibe R$ 5.000, 3 contas, +5% variação
- Resumo de empréstimos exibe R$ 10.000, 2 ativos, próximo pagamento 20/02
- Ranking mostra top 10 categorias ordenadas
- Gráfico de tendências renderiza 12 meses
- Metas exibem 5 progress bars com %
- Evolução de dívidas mostra linha decrescente
- Load time < 2 segundos

#### HP-2: Variação Month-over-Month
**Dado:** Mês atual R$ 3.500, mês anterior R$ 3.000
**Quando:** Visualizando indicador MoM
**Então:**
- Exibe "+16,7%" em vermelho
- Ícone ↑ vermelho ao lado
- Tooltip: "Gastos aumentaram R$ 500 comparado ao mês anterior"

#### HP-3: Ranking de Categorias Drill-Down
**Dado:** Usuário vê "Alimentação" #1 com R$ 2.000
**Quando:** Clica em "Alimentação"
**Então:**
- Navega para `/transactions?categoria=alimentacao`
- Lista transações da categoria
- Botão "Voltar ao Dashboard"

#### HP-4: Meta de Gastos - Dentro do Orçamento
**Dado:** Meta "Lazer" R$ 500, gasto R$ 350
**Quando:** Visualizando metas
**Então:**
- Progress bar 70% (verde)
- Texto: "R$ 350 / R$ 500"
- "R$ 150 restantes"
- Ícone ✅ verde

#### HP-5: Filtro de Data - Últimos 3 Meses
**Dado:** Usuário tem 2 anos de histórico
**Quando:** Seleciona "Últimos 3 meses" no filtro
**Então:**
- Gráficos atualizam em <500ms
- Eixo X mostra apenas 3 meses
- Ranking recalcula top 10 do período
- URL atualiza com query params `?period=3m`

---

### Prioridade 2: Edge Cases

#### EC-1: Novo Usuário - Sem Dados
**Dado:** Conta criada hoje, 0 transações
**Quando:** Acessa dashboard
**Então:**
- Cards de resumo mostram "R$ 0,00"
- Gráficos exibem estado vazio: "Adicione transações para ver insights"
- CTA: botão "Adicionar primeira transação"
- Widget de empréstimos oculto

#### EC-2: Dados Parciais - 1 Mês de Histórico
**Dado:** Usuário com transações apenas em janeiro/2025
**Quando:** Visualizando gráfico anual
**Então:**
- Gráfico mostra apenas 1 barra
- Mensagem: "(Dados parciais - 1 mês)"
- Comparação MoM desabilitada: "Histórico insuficiente"

#### EC-3: Saldo Negativo (Overdraft)
**Dado:** Conta com saldo -R$ 250
**Quando:** Visualizando resumo de contas
**Então:**
- Exibe "-R$ 250,00" em vermelho
- Ícone ⚠️ ao lado
- Tooltip: "Saldo negativo em 1 conta"

#### EC-4: Meta Excedida
**Dado:** Meta "Alimentação" R$ 500, gasto R$ 650
**Quando:** Visualizando metas
**Então:**
- Progress bar 130% (vermelho, ultrapassa 100%)
- Texto: "R$ 650 / R$ 500"
- "⚠️ R$ 150 acima da meta" (vermelho)
- Borda vermelha no card

#### EC-5: Zero Gastos em Categoria
**Dado:** Categoria "Educação" existe mas R$ 0 gasto
**Quando:** Visualizando ranking
**Então:**
- "Educação" não aparece no top 10
- Se forçar exibição, mostra "R$ 0,00 (0%)"

#### EC-6: Empréstimo Quitado Mid-Period
**Dado:** Empréstimo pago em 15/01, visualizando janeiro
**Quando:** Vendo evolução de dívidas
**Então:**
- Gráfico mostra queda abrupta em 15/01
- Tooltip: "Empréstimo X quitado"
- Saldo final: R$ 0,00

#### EC-7: Valores Extremos (> R$ 1M)
**Dado:** Transação de R$ 500.000 (compra de imóvel)
**Quando:** Renderizando gráfico mensal
**Então:**
- Eixo Y escala automaticamente
- Outros meses permanecem visíveis (não comprimidos)
- Hover tooltip: "R$ 500.000,00"

#### EC-8: Múltiplas Metas na Mesma Categoria
**Dado:** 2 metas diferentes para "Lazer" (erro de UX)
**Quando:** Calculando progresso
**Então:**
- Sistema soma orçamentos: R$ 500 + R$ 300 = R$ 800
- Exibe meta consolidada

#### EC-9: Dados Corrompidos - Categoria Sem Nome
**Dado:** Transação com `categoriaId: null`
**Quando:** Gerando ranking
**Então:**
- Agrupa sob "Sem Categoria"
- Permite clique para corrigir transações

---

### Prioridade 3: Error Conditions

#### ERR-1: API Timeout (Analytics Endpoint)
**Dado:** `/api/analytics/spending-trends` leva >10s
**Quando:** Dashboard tenta carregar
**Então:**
- Skeleton loading por 3s
- Após timeout: "Erro ao carregar tendências"
- Botão "Tentar novamente"
- Outros widgets continuam funcionando

#### ERR-2: Date Range Inválida
**Dado:** Usuário manipula URL: `?startDate=2025-01-31&endDate=2025-01-01`
**Quando:** Aplicando filtro
**Então:**
- Validação detecta data final < inicial
- Mensagem: "Data final deve ser posterior à inicial"
- Reverte para período padrão (últimos 30 dias)

#### ERR-3: Agregação MongoDB Falha
**Dado:** Agregação complexa causa timeout no DB
**Quando:** Calculando ranking de categorias
**Então:**
- Backend loga erro
- Retorna 503 Service Unavailable
- Frontend exibe: "Serviço temporariamente indisponível"

#### ERR-4: Gráfico Recharts Crash
**Dado:** Dados malformados (NaN, Infinity)
**Quando:** Renderizando gráfico
**Então:**
- Error boundary captura erro
- Fallback: tabela de dados
- Mensagem: "Erro ao renderizar gráfico (dados inconsistentes)"

#### ERR-5: Usuário Sem Permissão (Edge Case)
**Dado:** Token JWT expirado mas não detectado
**Quando:** Requisitando `/api/analytics/accounts-summary`
**Então:**
- Backend valida token
- Retorna 401 Unauthorized
- Frontend redireciona para `/login`

---

### Prioridade 4: Performance Scenarios

#### PERF-1: Large Dataset (10.000 Transações)
**Dado:** Usuário com 10.000 transações em 24 meses
**Quando:** Carregando dashboard
**Então:**
- Agregações MongoDB usam índices
- Query time < 500ms no backend
- Frontend renderiza em <2s
- Gráficos usam sampling se >365 pontos

#### PERF-2: Concurrent Users (100 simultâneos)
**Dado:** 100 usuários acessam dashboard ao mesmo tempo
**Quando:** Servidor processa requests
**Então:**
- Response time p95 < 1s
- Nenhum timeout de conexão
- Connection pool não esgota

#### PERF-3: Mobile 3G Connection
**Dado:** Usuário em rede 3G lenta
**Quando:** Carregando dashboard
**Então:**
- Skeleton loading imediato
- Widgets carregam progressivamente (top-down)
- Gráficos carregam por último
- Payload total < 500KB

#### PERF-4: Filtro de Data Rápido
**Dado:** Usuário alterna entre "1 mês", "3 meses", "1 ano" rapidamente
**Quando:** Aplicando filtros
**Então:**
- Debounce requests (max 1/segundo)
- Cancela requests pendentes
- UI não congela

---

### Prioridade 5: Security Scenarios

#### SEC-1: Cross-User Data Leak
**Dado:** Usuário A tenta acessar dados de Usuário B via `GET /api/analytics/accounts-summary?userId=B`
**Quando:** API valida request
**Então:**
- Ignora query param `userId`
- Usa `usuarioId` do JWT token
- Retorna apenas dados do Usuário A

#### SEC-2: SQL/NoSQL Injection
**Dado:** Usuário envia `?month=2025-01' OR '1'='1`
**Quando:** Backend processa
**Então:**
- Validação TypeBox rejeita formato inválido
- Retorna 400 Bad Request
- Nenhuma query executada

#### SEC-3: XSS em Nome de Categoria
**Dado:** Categoria com nome `<script>alert('xss')</script>`
**Quando:** Renderizando ranking
**Então:**
- React escapa automaticamente
- Exibe texto literal
- Script não executa

---

## 10. PLANO DE IMPLEMENTAÇÃO TÉCNICO (QPLAN)

### 📦 Fase 1: Backend - Analytics Service (3-4 dias)

#### Passo 1.1: Criar Módulo de Analytics
**Local:** `packages/api/src/analytics/`

**Estrutura:**
```
packages/api/src/analytics/
├── analytics.service.ts      # Funções de agregação MongoDB
├── analytics.calculator.ts   # Cálculos puros (variações, percentuais)
├── analytics.routes.ts       # Endpoints REST
├── analytics.service.spec.ts
└── analytics.calculator.spec.ts
```

#### Passo 1.2: Implementar Calculators (TDD)
**Arquivo:** `analytics.calculator.ts`

**Funções puras:**
```typescript
// Calcula variação percentual entre dois valores
function calcularVariacaoPercentual(atual: number, anterior: number): number

// Calcula percentual de cada item no total
function calcularPercentuais(valores: Map<string, number>): Map<string, number>

// Determina status da meta (ok, warning, exceeded)
function determinarStatusMeta(gasto: number, orcamento: number): 'ok' | 'warning' | 'exceeded'

// Formata séries temporais para gráficos
function formatarSerieTemporal(dados: TransacaoPorMes[]): ChartDataPoint[]
```

**Testes (TDD):**
- ✅ Variação positiva (+16,7%)
- ✅ Variação negativa (-5,2%)
- ✅ Divisão por zero (anterior = 0 → retorna Infinity ou null)
- ✅ Valores negativos (saldos negativos)
- ✅ Arrays vazios
- ✅ Edge case: 1 único ponto de dados

#### Passo 1.3: Implementar Service Layer
**Arquivo:** `analytics.service.ts`

**Funções de agregação:**
```typescript
async function getAccountsSummary(userId: UserId): Promise<AccountsSummary>
async function getLoansSummary(userId: UserId): Promise<LoansSummary>
async function getCategoryRankings(userId: UserId, month: string): Promise<CategoryRanking[]>
async function getSpendingTrends(userId: UserId, startDate: Date, endDate: Date): Promise<SpendingTrend[]>
async function getDebtEvolution(userId: UserId, startDate: Date, endDate: Date): Promise<DebtPoint[]>
async function getBudgetGoals(userId: UserId, month: string): Promise<BudgetGoal[]>
async function getSpendingChanges(userId: UserId, period: 'monthly' | 'yearly'): Promise<SpendingChanges>
```

**Padrões a seguir:**
- Usar early returns (C-9)
- Complexidade ciclomática ≤10 (C-11)
- Reutilizar funções existentes de `packages/api/src/services/` (C-13, C-14)
- Branded types para IDs (C-5)

#### Passo 1.4: API Routes com TypeBox
**Arquivo:** `analytics.routes.ts`

**Endpoints:**
```typescript
GET /api/analytics/accounts-summary
GET /api/analytics/loans-summary
GET /api/analytics/category-rankings?month=YYYY-MM
GET /api/analytics/spending-trends?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
GET /api/analytics/debt-evolution?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
GET /api/analytics/budget-goals?month=YYYY-MM
GET /api/analytics/spending-changes?period=monthly|yearly
```

**Schemas (TypeBox):**
```typescript
// packages/api-schema/src/analytics.schema.ts
const MonthParam = Type.String({ pattern: '^\\d{4}-(0[1-9]|1[0-2])$' })
const DateParam = Type.String({ format: 'date' })
const PeriodParam = Type.Union([Type.Literal('monthly'), Type.Literal('yearly')])
```

#### Passo 1.5: Testes de Integração
**Local:** `packages/api/test/analytics.spec.ts`

**Cenários:**
- ✅ Autenticação: 401 se não autenticado
- ✅ Validação: 400 se parâmetros inválidos
- ✅ Isolamento: Usuário A não vê dados de Usuário B
- ✅ Edge cases: Retorna arrays vazios se sem dados

---

### 🎨 Fase 2: Frontend - Data Layer (2 dias)

#### Passo 2.1: Criar Custom Hooks
**Local:** `packages/web/src/modules/dashboard/hooks/`

**Hooks:**
```typescript
// useAnalytics.ts
function useAccountsSummary()
function useLoansSummary()
function useCategoryRankings(month: string)
function useSpendingTrends(startDate: Date, endDate: Date)
function useDebtEvolution(startDate: Date, endDate: Date)
function useBudgetGoals(month: string)
function useSpendingChanges(period: 'monthly' | 'yearly')
```

**Padrão:** Usar React Query ou SWR para cache e revalidação

**Exemplo:**
```typescript
export function useAccountsSummary() {
  return useQuery({
    queryKey: ['accounts-summary'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/accounts-summary')
      if (!res.ok) throw new Error('Failed to load')
      return res.json()
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  })
}
```

#### Passo 2.2: Filtros Globais (Opcional)
**Local:** `packages/web/src/modules/dashboard/context/FilterContext.tsx`

**Se múltiplos widgets compartilham filtro de data:**
```typescript
type FilterState = {
  dateRange: { start: Date; end: Date }
  period: '1m' | '3m' | '6m' | '1y' | 'custom'
}

const FilterContext = createContext<FilterState>(...)
```

**Caso contrário:** Manter filtros locais em cada widget

---

### 🧩 Fase 3: UI Components - Widgets (4-5 dias)

#### Passo 3.1: Instalar Recharts
```bash
npm install recharts --workspace=packages/web
npm install -D @types/recharts --workspace=packages/web
```

#### Passo 3.2: Base Components
**Local:** `packages/web/src/modules/dashboard/components/`

**Componentes reutilizáveis:**
```typescript
// DashboardCard.tsx - Container padrão para widgets
type DashboardCardProps = {
  title: string
  icon?: ReactNode
  loading?: boolean
  error?: Error
  children: ReactNode
}

// MetricCard.tsx - Cards de métricas (Contas, Empréstimos)
type MetricCardProps = {
  label: string
  value: string | number
  change?: number  // Variação percentual
  icon: ReactNode
  trend?: 'up' | 'down'
}
```

#### Passo 3.3: Summary Widgets
**Arquivos:**
- `AccountsSummaryWidget.tsx`
- `LoansSummaryWidget.tsx`
- `SpendingChangesWidget.tsx`

**Exemplo (AccountsSummaryWidget):**
```tsx
export function AccountsSummaryWidget() {
  const { data, isLoading, error } = useAccountsSummary()

  if (isLoading) return <Skeleton />
  if (error) return <ErrorState onRetry={refetch} />

  return (
    <DashboardCard title="Contas" icon={<Wallet />}>
      <MetricCard
        label="Saldo Total"
        value={formatCurrency(data.totalBalance)}
        change={data.changePercent}
        trend={data.changePercent >= 0 ? 'up' : 'down'}
      />
      <p className="text-sm text-muted">{data.accountCount} contas</p>
    </DashboardCard>
  )
}
```

#### Passo 3.4: Charts - Tendências
**Arquivo:** `SpendingTrendsChart.tsx`

**Biblioteca:** Recharts `<LineChart>` ou `<BarChart>`

```tsx
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export function SpendingTrendsChart({ data }: { data: SpendingTrend[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip formatter={(value) => formatCurrency(value)} />
        <Line type="monotone" dataKey="despesas" stroke="#ef4444" />
        <Line type="monotone" dataKey="receitas" stroke="#10b981" />
      </LineChart>
    </ResponsiveContainer>
  )
}
```

**Acessibilidade:**
```tsx
<div role="img" aria-label="Gráfico de tendências de gastos mensais">
  <ResponsiveContainer>...</ResponsiveContainer>
</div>
```

#### Passo 3.5: Rankings & Goals
**Arquivos:**
- `CategoryRankingsWidget.tsx`
- `BudgetGoalsWidget.tsx`

**CategoryRankingsWidget:**
```tsx
export function CategoryRankingsWidget() {
  const currentMonth = format(new Date(), 'yyyy-MM')
  const { data: rankings } = useCategoryRankings(currentMonth)

  return (
    <DashboardCard title="🏆 Top Categorias">
      <ol>
        {rankings?.map((item, index) => (
          <li key={item.categoria._id} onClick={() => navigate(`/transactions?cat=${item.categoria._id}`)}>
            <span>{index + 1}. {item.categoria.nome}</span>
            <span>{formatCurrency(item.valor)}</span>
            <span className="text-muted">({item.percentual.toFixed(1)}%)</span>
          </li>
        ))}
      </ol>
    </DashboardCard>
  )
}
```

**BudgetGoalsWidget:**
```tsx
export function BudgetGoalsWidget() {
  const currentMonth = format(new Date(), 'yyyy-MM')
  const { data: goals } = useBudgetGoals(currentMonth)

  return (
    <DashboardCard title="🎯 Metas de Gastos">
      {goals?.map((goal) => (
        <div key={goal.categoria._id}>
          <p>{goal.categoria.nome}</p>
          <ProgressBar
            value={goal.gasto}
            max={goal.orcamento}
            status={goal.status} // 'ok' | 'warning' | 'exceeded'
          />
          <p>{formatCurrency(goal.gasto)} / {formatCurrency(goal.orcamento)}</p>
        </div>
      ))}
    </DashboardCard>
  )
}
```

#### Passo 3.6: Debt Evolution Chart
**Arquivo:** `DebtEvolutionWidget.tsx`

**Recharts:** `<AreaChart>` com gradiente

```tsx
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export function DebtEvolutionWidget() {
  const { data: evolution } = useDebtEvolution(subMonths(new Date(), 12), new Date())

  const trend = calcularTendencia(evolution) // 'increasing' | 'decreasing' | 'stable'

  return (
    <DashboardCard title="📉 Evolução de Dívidas">
      {trend === 'decreasing' && <Badge variant="success">↓ Reduzindo</Badge>}
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={evolution}>
          <defs>
            <linearGradient id="colorDebt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="totalDebt" stroke="#ef4444" fillOpacity={1} fill="url(#colorDebt)" />
        </AreaChart>
      </ResponsiveContainer>
    </DashboardCard>
  )
}
```

---

### 🏗️ Fase 4: Dashboard Page Assembly (1 dia)

#### Passo 4.1: Atualizar Dashboard Page
**Local:** `packages/web/src/pages/DashboardPage.tsx`

**Layout responsivo:**
```tsx
export function DashboardPage() {
  return (
    <div className="container mx-auto p-4">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">💰 Dashboard Financeiro</h1>
        <DateRangeFilter />
      </header>

      {/* Grid de métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <AccountsSummaryWidget />
        <LoansSummaryWidget />
        <SpendingChangesWidget period="monthly" />
        <SpendingChangesWidget period="yearly" />
      </div>

      {/* Gráfico de tendências */}
      <div className="mb-6">
        <SpendingTrendsWidget />
      </div>

      {/* Grid de análises */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <CategoryRankingsWidget />
        <BudgetGoalsWidget />
      </div>

      {/* Evolução de dívidas */}
      <div className="mb-6">
        <DebtEvolutionWidget />
      </div>
    </div>
  )
}
```

**Tailwind responsivo:**
- Mobile (<768px): 1 coluna
- Tablet (768-1024px): 2 colunas
- Desktop (≥1024px): 4 colunas para métricas, 2 para análises

#### Passo 4.2: Filtro de Data (Opcional)
**Arquivo:** `DateRangeFilter.tsx`

```tsx
export function DateRangeFilter() {
  const [period, setPeriod] = useState<'1m' | '3m' | '6m' | '1y'>('3m')

  const presets = [
    { label: '1 mês', value: '1m' },
    { label: '3 meses', value: '3m' },
    { label: '6 meses', value: '6m' },
    { label: '1 ano', value: '1y' },
  ]

  return (
    <div className="flex gap-2">
      {presets.map(preset => (
        <Button
          key={preset.value}
          variant={period === preset.value ? 'default' : 'outline'}
          onClick={() => setPeriod(preset.value)}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  )
}
```

---

### 🧪 Fase 5: Testing & QA (3 dias)

#### Passo 5.1: Testes Unitários (Backend)
**Local:** `packages/api/src/analytics/*.spec.ts`

**Cobertura:**
- ✅ Calculators: 100% (funções puras)
- ✅ Service: ≥80% (agregações MongoDB mockadas)
- ✅ Edge cases: arrays vazios, valores negativos, divisão por zero

**Ferramentas:** Vitest

#### Passo 5.2: Testes Unitários (Frontend)
**Local:** `packages/web/src/modules/dashboard/components/*.spec.tsx`

**Cobertura:**
- ✅ Renderização com dados mock
- ✅ Loading states
- ✅ Error states
- ✅ Interações (cliques, hovers)

**Ferramentas:** Vitest + React Testing Library

#### Passo 5.3: Testes de Integração (API)
**Local:** `packages/api/test/analytics.spec.ts`

**Cenários:**
- ✅ E2E: Criar transações → Chamar endpoint → Validar agregação
- ✅ Auth: Validar isolamento de dados entre usuários
- ✅ Performance: Medir tempo de resposta com 10k transações

#### Passo 5.4: Testes E2E (Playwright - Opcional)
**Local:** `packages/web/e2e/dashboard.spec.ts`

**Fluxo crítico:**
1. Login → Dashboard carrega → Valida métricas visíveis
2. Clica em categoria → Navega para transações
3. Define meta → Valida progress bar

#### Passo 5.5: Performance Testing
**Ferramentas:**
- Backend: Logs de query time
- Frontend: React Profiler, Lighthouse

**Métricas alvo:**
- API response time < 500ms (p95)
- Dashboard FCP < 1.5s
- TTI < 3s
- Gráficos render < 300ms

#### Passo 5.6: Accessibility Audit
**Ferramentas:** axe DevTools, Lighthouse

**Checklist:**
- ✅ ARIA labels em gráficos
- ✅ Contraste de cores ≥4.5:1
- ✅ Navegação por teclado
- ✅ Screen reader compatibility

---

### 🚀 Fase 6: Deployment & Optimization (1 dia)

#### Passo 6.1: Database Indexes
**Executar migrations:**
```javascript
// MongoDB indexes para performance
db.transacoes.createIndex({ usuarioId: 1, data: -1 })
db.transacoes.createIndex({ usuarioId: 1, categoriaId: 1, data: -1 })
db.emprestimos.createIndex({ usuarioId: 1, status: 1, dataVencimento: 1 })
db.contas.createIndex({ usuarioId: 1, ativa: 1 })
```

#### Passo 6.2: Caching (Opcional)
**Estratégia:** Redis para cache de agregações pesadas

```typescript
// Cache de 5 minutos para resumos
await redis.set(`analytics:${userId}:summary`, JSON.stringify(data), 'EX', 300)
```

#### Passo 6.3: Monitoring
**Logs:**
- Query times de agregações
- Erros de API
- Taxa de erros de gráficos

**Alertas:**
- API response time > 2s
- Error rate > 5%

---

## 11. ORDEM DE IMPLEMENTAÇÃO RESUMIDA (QPLAN)

### Semana 1: Backend Foundation
1. **Dia 1-2:** Analytics calculators + testes unitários (TDD)
2. **Dia 3-4:** Analytics service + agregações MongoDB
3. **Dia 5:** API routes + TypeBox schemas

### Semana 2: Frontend Core
4. **Dia 6-7:** Custom hooks + data fetching layer
5. **Dia 8:** Instalar Recharts + base components
6. **Dia 9-10:** Summary widgets (contas, empréstimos, variações)

### Semana 3: Advanced Features
7. **Dia 11-12:** Charts (tendências, dívidas)
8. **Dia 13:** Rankings + Goals widgets
9. **Dia 14:** Dashboard page assembly + filtros

### Semana 4: Testing & Polish
10. **Dia 15-16:** Testes unitários (backend + frontend)
11. **Dia 17:** Testes de integração + E2E
12. **Dia 18:** Performance tuning + accessibility
13. **Dia 19:** Deployment + monitoring

---

## 12. PADRÕES A REUTILIZAR (QPLAN)

### Do Codebase Existente

1. **Branded Types:** `UserId`, `AccountId`, `CategoriaId` de `packages/shared/db-types.override.ts`
2. **Calculators Existentes:**
   - `calcularSaldoConsolidado()` de [conta.service.ts:84](../../packages/api/src/services/conta.service.ts#L84)
   - `calcularPercentualLimite()` de [invoice.calculator.ts:42](../../packages/api/src/services/invoice.calculator.ts#L42)
3. **Date Handling:** Padrões de `date-fns` de [loan.calculator.ts:33-44](../../packages/api/src/services/loan.calculator.ts#L33-L44)
4. **Error Handling:** Padrões de API routes existentes
5. **UI Components:** Reutilizar `Button`, `Card`, `Badge` de `packages/ui/`

---

## 13. BIBLIOTECA DE GRÁFICOS: RECHARTS (Recomendação)

### Por Que Recharts?

#### ✅ **Vantagens**
1. **TypeScript First-Class:** Definições de tipo nativas
2. **API Simples:** Componentes React intuitivos
3. **Documentação Excelente:** 24.8K+ stars, comunidade ativa
4. **Responsivo:** `<ResponsiveContainer>` out-of-the-box
5. **Customizável:** Suporta tooltips, legendas, gradientes
6. **Performance Adequada:** Suficiente para <1000 pontos de dados

#### ⚠️ **Desvantagens**
- Bundle size moderado (~400KB)
- Menos flexível que Visx para visualizações complexas

### Alternativas Consideradas

| Biblioteca | Pros | Cons | Melhor Para |
|------------|------|------|-------------|
| **Recharts** | Simples, TypeScript, docs | Bundle size | Projeto atual ✅ |
| **Visx** | Máxima customização, D3 | Curva aprendizado | Viz complexas |
| **Tremor** | Dashboard completo | Menos controle | Protótipos rápidos |
| **Chart.js** | Leve, popular | API imperativa | Apps não-React |

### Instalação
```bash
npm install recharts --workspace=packages/web
npm install -D @types/recharts --workspace=packages/web
```

### Exemplos de Uso

#### Line Chart (Tendências)
```tsx
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

<ResponsiveContainer width="100%" height={300}>
  <LineChart data={data}>
    <XAxis dataKey="month" />
    <YAxis />
    <Tooltip formatter={(value) => `R$ ${value}`} />
    <Legend />
    <Line type="monotone" dataKey="receitas" stroke="#10b981" strokeWidth={2} />
    <Line type="monotone" dataKey="despesas" stroke="#ef4444" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
```

#### Area Chart (Dívidas)
```tsx
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

<ResponsiveContainer width="100%" height={200}>
  <AreaChart data={debtData}>
    <defs>
      <linearGradient id="colorDebt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
      </linearGradient>
    </defs>
    <XAxis dataKey="date" />
    <YAxis />
    <Tooltip formatter={(value) => formatCurrency(value)} />
    <Area type="monotone" dataKey="totalDebt" stroke="#ef4444" fill="url(#colorDebt)" />
  </AreaChart>
</ResponsiveContainer>
```

#### Bar Chart (Comparação Anual)
```tsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

<ResponsiveContainer width="100%" height={300}>
  <BarChart data={comparisonData}>
    <XAxis dataKey="month" />
    <YAxis />
    <Tooltip />
    <Legend />
    <Bar dataKey="2024" fill="#3b82f6" />
    <Bar dataKey="2025" fill="#10b981" />
  </BarChart>
</ResponsiveContainer>
```

---

## 14. ANTI-PADRÕES A EVITAR (QPLAN)

❌ **Evitar:**
1. Buscar todas transações no frontend (usar agregações backend)
2. Calcular percentuais em componentes React (mover para service/calculator)
3. Gráficos sem loading states (sempre mostrar skeleton)
4. Hardcoded date ranges (tornar configurável)
5. Ignorar mobile responsiveness
6. Gráficos sem fallback para erro
7. Acessibilidade como "afterthought"
8. Queries MongoDB sem índices
9. Nested ternaries em renderização condicional
10. Usar `any` em tipos TypeScript

✅ **Fazer:**
1. Agregações no backend (MongoDB aggregation pipeline)
2. Funções puras para cálculos (testabilidade)
3. Loading, error e empty states consistentes
4. Filtros de data flexíveis
5. Mobile-first design
6. Error boundaries para gráficos
7. ARIA labels desde o início
8. Criar índices antes de deployment
9. Early returns e componentes pequenos
10. Branded types e type safety rigoroso

---

## 15. CRITÉRIOS DE ACEITAÇÃO FINAIS (QPLAN)

### ✅ Funcionalidade
1. [ ] Todos os 7 widgets renderizam corretamente
2. [ ] Dados calculados são precisos (validado com testes)
3. [ ] Filtros de data funcionam e atualizam todos widgets
4. [ ] Drill-down de categorias navega corretamente
5. [ ] Metas exibem status visual correto

### ✅ Performance
6. [ ] Dashboard carrega em <2s (10k transações)
7. [ ] API response time p95 <1s
8. [ ] Gráficos renderizam em <300ms
9. [ ] Filtros atualizam em <500ms
10. [ ] Mobile 3G carrega em <5s

### ✅ Qualidade
11. [ ] Cobertura de testes unitários ≥80%
12. [ ] Testes de integração passam (isolamento de usuários)
13. [ ] Biome check passa sem erros
14. [ ] TypeScript sem erros ou `any`
15. [ ] Nenhuma vulnerabilidade de segurança

### ✅ UX/Acessibilidade
16. [ ] Skeleton loading em todos widgets
17. [ ] Error states com botão "Tentar novamente"
18. [ ] Estados vazios com CTAs claros
19. [ ] ARIA labels em gráficos
20. [ ] Navegação por teclado funcional
21. [ ] Contraste de cores ≥4.5:1
22. [ ] Responsivo em mobile/tablet/desktop

---

## 16. PRÓXIMOS PASSOS

**Para iniciar implementação:**
1. ✅ Revisar e aprovar este documento (QPO/QUX/QPLAN)
2. ✅ Confirmar biblioteca de gráficos (Recharts recomendado)
3. ✅ Criar branch `feat/030-dashboard-analytics`
4. ✅ Seguir ordem de implementação (Fase 1 → Backend TDD)

**Comando para iniciar:**
```bash
QCODE: "Implementar Fase 1 - Analytics Calculators (TDD) conforme feat-030-dashboard-analytics-insights.md"
```

---

---

## 17. ANÁLISE DO ESTADO ATUAL (2025-10-17)

### ✅ O Que Já Existe

1. **Backend - Dashboard Service Completo**
   - Arquivo: `packages/api/src/services/dashboard.service.ts`
   - Funções implementadas:
     - `getSaldoConsolidado()` - Agrega contas, cartões, empréstimos
     - `getResumoMensal()` - Receitas vs despesas com variação MoM
     - `getProximosVencimentos()` - Parcelas de empréstimos próximas
     - `getGastosPorCategoria()` - Top categorias com percentuais
     - `getAlertas()` - Cartões no limite, parcelas atrasadas
   - Todas funções usam agregação MongoDB correta
   - Validação de `usuarioId` presente
   - Cálculos delegados a `dashboard.calculator.ts`

2. **Backend - Dashboard Routes**
   - Arquivo: `packages/api/src/routes/dashboard.routes.ts`
   - Endpoints funcionais:
     - `GET /dashboard` - Dados completos
     - `GET /dashboard/saldo` - Saldo consolidado
     - `GET /dashboard/resumo?mes=X&ano=Y` - Resumo mensal
     - `GET /dashboard/vencimentos` - Próximos vencimentos
     - `GET /dashboard/gastos?mes=X&ano=Y` - Gastos por categoria
     - `GET /dashboard/alertas` - Alertas ativos

3. **Frontend - Dashboard Básico Funcional**
   - Arquivo: `packages/web/src/pages/DashboardPage.tsx`
   - Widgets existentes:
     - 4 Cards de saldo (contas, cartões, empréstimos, patrimônio líquido)
     - Widget de alertas com severidade colorida
     - Resumo mensal (receitas/despesas/saldo/variação)
     - Vencimentos próximos (7 dias)
     - Gastos por categoria (top 5, progress bars)
     - VencimentosProximosWidget (boletos)

4. **Frontend - Recharts Instalado**
   - Versão: 3.2.1
   - Já em uso em `BoletoCharts.tsx`
   - Exemplos de PieChart funcionais

5. **Frontend - Hooks React Query**
   - Sistema de autenticação com JWT
   - Hooks existentes para transações, contas, cartões

### ⚠️ Problemas Identificados

1. **Dashboard Retorna Dados Vazios**
   - Dashboard renderiza mas mostra R$ 0,00 em todos cards
   - "Nenhum gasto registrado" apesar de dados existirem
   - **Causa provável:** Falta de seed data ou problemas de autenticação
   - **Ação:** Verificar se usuário logado tem transações no banco

2. **Faltam Visualizações Avançadas**
   - Não há gráficos de tendências temporais
   - Faltam comparações MoM/YoY visuais
   - Não há evolução de patrimônio líquido
   - Faltam projeções/forecasts

3. **Faltam Insights Inteligentes**
   - Nenhuma análise preditiva
   - Sem recomendações baseadas em padrões
   - Sem detecção de anomalias

### 🎯 O Que Implementar (Priorizado)

#### **P0 - Essencial (Semana 1-2)**
1. **Analytics Service Backend** (NOVO)
   - Criar `packages/api/src/services/analytics.service.ts`
   - Funções:
     - `getSpendingTrends(usuarioId, months)` - Tendências 3/6/12 meses
     - `getCategoryDistribution(usuarioId, mes, ano)` - Donut chart data
     - `getNetWorthHistory(usuarioId, months)` - Evolução patrimônio
     - `generateInsights(usuarioId)` - Insights automáticos
   - Adicionar routes em `dashboard.routes.ts`

2. **Widgets de Gráficos** (NOVOS)
   - `SpendingTrendsWidget.tsx` - Line chart receitas vs despesas (6 meses)
   - `CategoryDistributionWidget.tsx` - Donut chart com drill-down
   - `NetWorthTrendWidget.tsx` - Area chart patrimônio líquido
   - `InsightsPanel.tsx` - Cards de insights com ícones

3. **Hooks React Query** (NOVOS)
   - `packages/web/src/modules/dashboard/hooks/useAnalytics.ts`
   - Hooks para cada endpoint de analytics
   - Cache de 5 minutos

#### **P1 - Importante (Semana 3)**
4. **Cashflow Forecast Widget**
   - Projeção de saldo 30 dias
   - Algoritmo simples: médias móveis + receitas/despesas recorrentes
   - Highlight de dias com saldo projetado negativo

5. **Budget Progress Widget Melhorado**
   - Integrar com sistema de orçamentos existente
   - Comparar gasto real vs meta
   - Color-coding por status

#### **P2 - Desejável (Semana 4)**
6. **Comparações Temporais**
   - Widget de variação MoM/YoY visual
   - Sparklines para tendências rápidas

7. **Debt Evolution Widget**
   - Gráfico de evolução de empréstimos
   - Projeção de quitação

### 📋 Plano de Implementação Revisado

#### **Fase 1: Backend Analytics (3 dias)**
- [ ] Criar `analytics.service.ts` com funções base
- [ ] Adicionar MongoDB aggregations otimizadas
- [ ] Criar routes `/dashboard/analytics/*`
- [ ] Testes unitários para calculators
- [ ] Testes de integração para routes

#### **Fase 2: Frontend Core Widgets (3 dias)**
- [ ] Criar `useAnalytics.ts` hooks
- [ ] Implementar `SpendingTrendsWidget` (line chart)
- [ ] Implementar `CategoryDistributionWidget` (donut chart)
- [ ] Implementar `NetWorthTrendWidget` (area chart)
- [ ] Integrar widgets no `DashboardPage.tsx`

#### **Fase 3: Insights & Forecasting (2 dias)**
- [ ] Algoritmo de geração de insights
- [ ] `InsightsPanel.tsx` component
- [ ] Cashflow forecast básico (linear projection)
- [ ] `CashflowForecastWidget.tsx`

#### **Fase 4: Polish & Testing (2 dias)**
- [ ] Loading skeletons para novos widgets
- [ ] Error boundaries
- [ ] Empty states amigáveis
- [ ] Mobile responsiveness
- [ ] Accessibility (ARIA labels)
- [ ] Performance optimization
- [ ] E2E testing

### 🛠️ Decisões Técnicas

1. **Recharts:** Confirmado (já instalado, usado em BoletoCharts)
2. **Padrão de Widgets:** Reutilizar estrutura de `VencimentosProximosWidget`
3. **Agregações:** MongoDB aggregation pipeline (performance)
4. **Cache:** React Query staleTime de 5 minutos
5. **Tipos:** Criar `packages/shared/types/analytics.types.ts`

### 📊 Métricas de Sucesso

**Antes (Estado Atual):**
- Dashboard mostra apenas dados estáticos
- Sem visualizações temporais
- Usuário não tem insights acionáveis

**Depois (Meta):**
- 8+ widgets interativos
- Tendências 3/6/12 meses visualizadas
- Insights automáticos gerados
- Forecasting de 30 dias
- 85% dos usuários ativos visualizam dashboard semanalmente
- Tempo médio de sessão > 3 minutos

---

**Status:** 🔄 IN PROGRESS - Fase 1 (Backend Analytics)
**Estimativa Revisada:** 10 dias úteis
**Prioridade:** P0 (Critical Enhancement)
**Dependências Confirmadas:** ✅ Todas satisfeitas
**Próximo Passo:** Implementar `analytics.service.ts`
