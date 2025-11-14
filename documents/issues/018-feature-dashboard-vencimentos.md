# Issue #018: Feature - Dashboard "Próximos Vencimentos" with Boletos

**Prioridade:** P1 (High)
**Tipo:** Feature
**Estimativa:** 2-3 horas

## Objetivo

Add "Próximos Vencimentos" widget to Dashboard showing pending boletos to be paid in the next 7 days.

## Descrição

The Dashboard should display a "Próximos Vencimentos" section listing boletos that are due soon, helping users stay on top of their bills and avoid late payments.

**Impact:**
- ✅ **Proactive Alerts:** Users see upcoming payments at a glance
- ⏰ **Late Payment Prevention:** Visual reminder reduces missed payments
- 📊 **Financial Overview:** Part of holistic dashboard view
- 💰 **Budget Planning:** Users can plan cash flow better

## Requisitos Funcionais

### Widget Display
1. **Title:** "Próximos Vencimentos"
2. **Subtitle:** "Boletos pendentes nos próximos 7 dias"
3. **Content:**
   - List of pending boletos (status: pendente or vencido)
   - Due date within next 7 days
   - Show: Description, Amount, Due Date, Days Remaining
4. **Summary:**
   - Total amount to pay
   - Count of boletos
5. **Action:**
   - "Ver todos" link → `/boletos?status=pendente`
6. **Empty State:**
   - "Nenhum vencimento próximo" (hide widget or show friendly message)

### Data Requirements
- Fetch from API: `GET /api/boletos/vencimentos?days=7`
- Filter: `status = pendente` OR `status = vencido`
- Sort: By due date (ascending)
- Limit: Show up to 5 boletos (link to see all)

### Visual Design
- Card-based widget (consistent with other dashboard widgets)
- Color-coded by urgency:
  - 🔴 Red: Overdue (vencido)
  - 🟡 Yellow: Due in 1-3 days
  - 🟢 Green: Due in 4-7 days
- Icons: Calendar, Clock, DollarSign
- Hover states on list items

## Análise de Padrões (QPLAN)

### Similar Implementation: VencimentosProximosWidget
**Status:** ✅ Already implemented!

**File:** [packages/web/src/modules/dashboard/components/VencimentosProximosWidget.tsx](../../packages/web/src/modules/dashboard/components/VencimentosProximosWidget.tsx)

**Current Implementation:**
- Hook: `useVencimentosProximos(7)` from `useBoletos`
- Displays boletos vencendo em 7 dias
- Shows total value
- Link to `/boletos?status=pendente`

**Issue:** Widget exists but **NOT integrated into DashboardPage** yet!

### Integration Required
**File to Modify:** [packages/web/src/pages/DashboardPage.tsx](../../packages/web/src/pages/DashboardPage.tsx)

**Current Dashboard Structure:**
```typescript
// DashboardPage.tsx (current)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <SaldoConsolidadoWidget />
  <ResumoMensalWidget />
  <GastosPorCategoriaWidget />
  {/* Missing: VencimentosProximosWidget */}
</div>
```

**Target Structure:**
```typescript
// DashboardPage.tsx (updated)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <SaldoConsolidadoWidget />
  <ResumoMensalWidget />
  <VencimentosProximosWidget />  {/* ← ADD THIS */}
  <GastosPorCategoriaWidget />
</div>
```

## Cenários de Teste (QUX)

### Happy Path
- ✅ User has 3 pending boletos in next 7 days
- ✅ Widget displays all 3 boletos
- ✅ Total amount calculated correctly
- ✅ "Ver todos" link navigates to `/boletos?status=pendente`
- ✅ Color coding shows urgency (red, yellow, green)

### Edge Cases
- ⚠️ No pending boletos → Hide widget or show empty state
- ⚠️ 10+ pending boletos → Show first 5 + "Ver todos os 10"
- ⚠️ Boleto overdue → Show in red with "Vencido" label
- ⚠️ Boleto due today → Show "Hoje" instead of "0 dias"
- ⚠️ Very long boleto description → Truncate with ellipsis

### Error Conditions
- ❌ API error → Show error message with retry button
- ❌ Network timeout → Show cached data (if available)
- ❌ Empty response → Show "Nenhum vencimento próximo"

### Performance
- 📊 Widget render < 100ms
- 📊 API call < 300ms (from backend issue #012)
- 📊 Dashboard load with widget < 1.5s

### UX Considerations
- 💡 Skeleton loading while fetching
- 💡 Smooth transitions on data load
- 💡 Hover effect on list items
- 💡 Click boleto → navigate to details (future)
- 💡 Badge showing count of overdue boletos

## Implementação (QCODE)

### Step 1: Verify Widget Component Exists
```bash
# Check if VencimentosProximosWidget exists
ls packages/web/src/modules/dashboard/components/VencimentosProximosWidget.tsx
```

**Expected:** ✅ File exists (from Issue #012 implementation)

### Step 2: Import and Add to DashboardPage
```typescript
// packages/web/src/pages/DashboardPage.tsx

import { VencimentosProximosWidget } from '@/modules/dashboard/components/VencimentosProximosWidget';

export const DashboardPage = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <SaldoConsolidadoWidget />
        <ResumoMensalWidget />
        <VencimentosProximosWidget />  {/* ← ADD THIS LINE */}
        <GastosPorCategoriaWidget />
      </div>
    </div>
  );
};
```

### Step 3: Verify Hook Works
```typescript
// packages/web/src/modules/dashboard/components/VencimentosProximosWidget.tsx

import { useVencimentosProximos } from '@/modules/boletos/hooks/useBoletos';

export const VencimentosProximosWidget = () => {
  const { data: boletos, isLoading, error } = useVencimentosProximos(7);

  if (isLoading) {
    return <WidgetSkeleton />;
  }

  if (error) {
    return <ErrorState message="Erro ao carregar vencimentos" onRetry={refetch} />;
  }

  if (!boletos || boletos.length === 0) {
    return null; // Hide widget if no upcoming payments
  }

  const totalAmount = boletos.reduce((sum, b) => sum + b.valor, 0);

  return (
    <Card.Root className="p-4">
      <Card.Header>
        <h3 className="text-lg font-semibold">Próximos Vencimentos</h3>
        <p className="text-sm text-gray-500">Próximos 7 dias</p>
      </Card.Header>

      <Card.Body>
        <div className="space-y-2">
          {boletos.slice(0, 5).map((boleto) => (
            <BoletoVencimentoItem key={boleto._id} boleto={boleto} />
          ))}
        </div>

        <div className="mt-4 pt-3 border-t flex justify-between items-center">
          <span className="text-sm text-gray-600">Total a pagar:</span>
          <span className="font-bold text-lg">{formatCurrency(totalAmount)}</span>
        </div>
      </Card.Body>

      <Card.Footer>
        <Link to="/boletos?status=pendente" className="text-blue-600 hover:underline text-sm">
          Ver todos ({boletos.length})
        </Link>
      </Card.Footer>
    </Card.Root>
  );
};
```

### Step 4: Create BoletoVencimentoItem Component (If Needed)
```typescript
// packages/web/src/modules/dashboard/components/BoletoVencimentoItem.tsx

import { Calendar, Clock } from 'lucide-react';
import { differenceInDays } from 'date-fns';

type Props = {
  boleto: Boleto;
};

export const BoletoVencimentoItem = ({ boleto }: Props) => {
  const daysRemaining = differenceInDays(new Date(boleto.dataVencimento), new Date());

  const getUrgencyColor = () => {
    if (daysRemaining < 0) return 'text-red-600 bg-red-50';
    if (daysRemaining <= 3) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  const getDaysText = () => {
    if (daysRemaining < 0) return 'Vencido';
    if (daysRemaining === 0) return 'Hoje';
    if (daysRemaining === 1) return '1 dia';
    return `${daysRemaining} dias`;
  };

  return (
    <div className="flex items-center justify-between p-2 rounded hover:bg-gray-50 transition-colors">
      <div className="flex-1">
        <p className="font-medium text-sm line-clamp-1">{boleto.descricao}</p>
        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
          <Calendar className="h-3 w-3" />
          <span>{formatDate(boleto.dataVencimento)}</span>
        </div>
      </div>

      <div className="text-right ml-4">
        <p className="font-bold text-sm">{formatCurrency(boleto.valor)}</p>
        <span className={`text-xs px-2 py-0.5 rounded-full ${getUrgencyColor()}`}>
          <Clock className="h-3 w-3 inline mr-1" />
          {getDaysText()}
        </span>
      </div>
    </div>
  );
};
```

## Arquivos a Modificar

```
packages/web/src/
  pages/
    DashboardPage.tsx                                        # Import and add widget
  modules/dashboard/components/
    VencimentosProximosWidget.tsx                            # Verify exists (should)
    BoletoVencimentoItem.tsx                                 # Create if needed
```

## Critérios de Aceitação

1. ✅ Widget displays on Dashboard
2. ✅ Shows boletos pending in next 7 days/15 days/ 1 month (with tabs)
3. ✅ Color-coded by urgency (red/yellow/green)
4. ✅ Total amount calculated correctly
5. ✅ "Ver todos" link works
6. ✅ Empty state handled gracefully (hide widget)
7. ✅ Loading state shows skeleton
8. ✅ Error state shows retry button
9. ✅ Performance: Widget renders < 500ms
10. ✅ Responsive on mobile

## Testes (QCHECK)

### Manual Testing
- [ ] Navigate to `/dashboard`
- [ ] Verify "Próximos Vencimentos" widget appears
- [ ] Check boletos listed match filter (7 days)
- [ ] Verify color coding (overdue = red, soon = yellow)
- [ ] Click "Ver todos" → redirects to `/boletos?status=pendente`
- [ ] Test empty state (no pending boletos)
- [ ] Test error state (disconnect network)
- [ ] Test mobile layout (resize to 375px)

### Automated Tests
```typescript
// VencimentosProximosWidget.spec.tsx
describe('VencimentosProximosWidget', () => {
  it('should display boletos vencendo em 7 dias', () => {
    const boletos = [
      { descricao: 'Conta de Luz', valor: 150, dataVencimento: addDays(new Date(), 3) },
    ];
    render(<VencimentosProximosWidget />, { mockData: { boletos } });

    expect(screen.getByText('Conta de Luz')).toBeInTheDocument();
    expect(screen.getByText('R$ 150,00')).toBeInTheDocument();
  });

  it('should hide widget when no boletos', () => {
    render(<VencimentosProximosWidget />, { mockData: { boletos: [] } });
    expect(screen.queryByText('Próximos Vencimentos')).not.toBeInTheDocument();
  });

  it('should show overdue boletos in red', () => {
    const boletos = [
      { descricao: 'Vencido', valor: 100, dataVencimento: subDays(new Date(), 2) },
    ];
    render(<VencimentosProximosWidget />, { mockData: { boletos } });

    const badge = screen.getByText('Vencido');
    expect(badge).toHaveClass('text-red-600');
  });
});
```

## Dependências

- #012 (Gestão de Boletos) - Backend + hooks already implemented
- #007 (Dashboard) - Base dashboard structure

## Referências

- [VencimentosProximosWidget](../../packages/web/src/modules/dashboard/components/VencimentosProximosWidget.tsx)
- [DashboardPage](../../packages/web/src/pages/DashboardPage.tsx)
- [useBoletos Hook](../../packages/web/src/modules/boletos/hooks/useBoletos.ts)
- [CLAUDE.md](../../CLAUDE.md) - C-4 (Composable Components)

---

## Status

**Status:** ✅ **ALMOST DONE** - Widget exists, just needs integration
**Prioridade:** P1 - High
**Tempo Estimado:** 1-2 hours (only integration + testing)
**Blocked By:** None
**Next Steps:**
1. Import VencimentosProximosWidget into DashboardPage
2. Add to grid layout
3. Test and verify
