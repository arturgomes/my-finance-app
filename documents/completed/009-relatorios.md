# Issue #009: Relatórios e Análises

**Prioridade:** P2 (Post-MVP)
**Tipo:** Feature
**Estimativa:** 6-8 dias

## Objetivo

Implementar sistema de relatórios personalizáveis com análises de tendências e evolução patrimonial.

## Requisitos Funcionais

### Tipos de Relatórios
1. **Fluxo de Caixa**
   - Receitas vs. Despesas por período
   - Detalhamento por categoria
   - Visualização mensal/trimestral/anual

2. **Evolução Patrimonial**
   - Patrimônio líquido ao longo do tempo
   - Gráfico de linha temporal
   - Comparação ano a ano

3. **Análise de Gastos**
   - Top categorias
   - Distribuição percentual
   - Comparação entre períodos
   - Tendências (crescimento/queda)

4. **Análise de Cartões**
   - Uso de limite por cartão
   - Evolução de faturas
   - Gastos por categoria por cartão

5. **Performance de Metas**
   - Metas concluídas vs. não concluídas
   - Tempo médio de conclusão
   - Taxa de sucesso

### Filtros e Personalização
- Período customizável (dia, semana, mês, trimestre, ano, custom)
- Filtro por categoria
- Filtro por conta/cartão
- Exportação (PDF, CSV, imagem)

## Cenários de Teste

### Happy Path
- ✅ Gerar relatório mensal
- ✅ Gerar relatório trimestral
- ✅ Gerar relatório anual
- ✅ Filtrar por categoria
- ✅ Filtrar por conta
- ✅ Comparar dois períodos
- ✅ Exportar como PDF
- ✅ Exportar como CSV
- ✅ Visualizar tendências

### Edge Cases
- ⚠️ Período sem transações
- ⚠️ Período com 1000+ transações
- ⚠️ Período de 5 anos
- ⚠️ Comparação de períodos muito diferentes
- ⚠️ Relatório com 50+ categorias
- ⚠️ Exportação de relatório grande (>100 páginas)
- ⚠️ Data inicial > data final (deve falhar)
- ⚠️ Primeiro mês de uso (sem dados históricos)

### Error Conditions
- ❌ Gerar relatório sem período definido
- ❌ Filtro com categoria inexistente
- ❌ Exportação falha (sem permissão de arquivo)
- ❌ Timeout em relatório muito grande
- ❌ Dados corrompidos

### Performance
- 📊 Gerar relatório mensal < 1s
- 📊 Gerar relatório anual < 3s
- 📊 Renderizar gráficos < 500ms
- 📊 Exportar PDF < 2s
- 📊 Exportar CSV < 1s

### UX Considerations
- 💡 Preview antes de exportar
- 💡 Gráficos interativos
- 💡 Zoom em períodos
- 💡 Compartilhar via e-mail/WhatsApp
- 💡 Templates pré-configurados
- 💡 Salvar relatórios favoritos

## Implementação (TDD)

### 1. Relatórios Service
```typescript
// src/modules/reports/reports.service.ts

type PeriodoRelatorio = {
  inicio: Date;
  fim: Date;
};

type FiltrosRelatorio = {
  periodo: PeriodoRelatorio;
  categoriaIds?: CategoriaId[];
  contaIds?: ContaId[];
  cartaoIds?: CartaoId[];
};

type RelatorioFluxoCaixa = {
  periodo: PeriodoRelatorio;
  receitas: number;
  despesas: number;
  saldo: number;
  porCategoria: Map<CategoriaId, { receitas: number; despesas: number }>;
  porMes: { mes: Date; receitas: number; despesas: number; saldo: number }[];
};

type RelatorioPatrimonio = {
  evolucao: { data: Date; valor: number }[];
  valorInicial: number;
  valorFinal: number;
  variacao: number;
  variacaoPercentual: number;
};

type RelatorioGastos = {
  totalDespesas: number;
  porCategoria: {
    categoria: Categoria;
    valor: number;
    percentual: number;
    tendencia: 'alta' | 'baixa' | 'estavel';
  }[];
  comparacaoPeriodoAnterior?: {
    variacao: number;
    variacaoPercentual: number;
  };
};

function gerarRelatorioFluxoCaixa(
  userId: UsuarioId,
  filtros: FiltrosRelatorio
): Promise<RelatorioFluxoCaixa>;

function gerarRelatorioPatrimonio(
  userId: UsuarioId,
  periodo: PeriodoRelatorio
): Promise<RelatorioPatrimonio>;

function gerarRelatorioGastos(
  userId: UsuarioId,
  filtros: FiltrosRelatorio
): Promise<RelatorioGastos>;

function compararPeriodos(
  userId: UsuarioId,
  periodo1: PeriodoRelatorio,
  periodo2: PeriodoRelatorio
): Promise<ComparacaoRelatorio>;
```

### 2. Análise de Tendências
```typescript
// src/modules/reports/trends.analyzer.ts

type Tendencia = 'alta' | 'baixa' | 'estavel';

function analisarTendencia(
  valores: number[],
  limiarEstavel?: number
): Tendencia;

function calcularMediaMovel(valores: number[], janela: number): number[];

function identificarPicos(valores: number[], desviosPadrao: number): Date[];

function preverProximoPeriodo(historico: number[]): number;
```

### 3. Exportação
```typescript
// src/modules/reports/export.service.ts

type FormatoExportacao = 'pdf' | 'csv' | 'png';

function exportarPDF(relatorio: any): Promise<string>; // retorna file path
function exportarCSV(relatorio: any): Promise<string>;
function exportarImagem(grafico: any): Promise<string>;
function compartilhar(filePath: string, tipo: 'email' | 'whatsapp'): Promise<void>;
```

### 4. Agregações
```typescript
// src/modules/reports/aggregations.ts

function agruparPorMes(transacoes: Transacao[]): Map<string, Transacao[]>;
function agruparPorCategoria(transacoes: Transacao[]): Map<CategoriaId, Transacao[]>;
function calcularTotaisPorCategoria(
  transacoes: Map<CategoriaId, Transacao[]>
): Map<CategoriaId, number>;
function calcularPercentuais(totais: Map<CategoriaId, number>): Map<CategoriaId, number>;
```

## Critérios de Aceitação

1. Relatórios de Fluxo de Caixa funcionais
2. Relatórios de Evolução Patrimonial funcionais
3. Análise de Gastos com tendências
4. Comparação entre períodos
5. Exportação PDF funcional
6. Exportação CSV funcional
7. Gráficos interativos
8. Filtros funcionais
9. Testes unitários (>80% coverage)
10. Testes de integração para agregações
11. Performance dentro dos requisitos

## Dependências

- #002 (Modelo de Dados)
- #003 (Autenticação)
- #004 (Transações)
- #005 (Contas e Cartões)
- #006 (Empréstimos)
- #008 (Planejamento - para metas)

## Referências

- [PRD.md](../../PRD.md) - Seção 3 (Relatórios e Insights)
- [CLAUDE.md](../../CLAUDE.md) - C-3 (Pure Functions), C-11 (Complexity), T-11 (Property Testing)
