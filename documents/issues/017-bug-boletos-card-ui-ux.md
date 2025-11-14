# Issue #017: Bug - Boletos Card UI/UX Improvements

**Prioridade:** P1 (High)
**Tipo:** Bug/UX
**Estimativa:** 3-4 horas

## Objetivo

Improve the UI/UX of boletos cards and ensure action buttons follow the @my-billings/ui design system patterns consistently.

## Descrição do Problema

The current BoletoCard component has visual inconsistencies and doesn't follow the established UI patterns from `@my-billings/ui` package:

**Current Issues:**
1. 🎨 **Inconsistent styling** - Card doesn't match design system
2. 🔘 **Button patterns not aligned** - Using different button variants than other cards
3. 📱 **Poor mobile responsiveness** - Layout breaks on small screens
4. ⚡ **Visual hierarchy unclear** - Important info not emphasized
5. 🎭 **Status colors not intuitive** - Doesn't follow established color scheme

**Impact:**
- 📉 **UX Consistency:** Breaks visual harmony across app
- 🤔 **User Confusion:** Different button styles create cognitive load
- 📱 **Mobile Users:** Poor experience on small screens

## Análise de Padrões Existentes (QPLAN)

### Reference: BudgetCard Component
The BudgetCard uses Compound Components pattern (Issue #015) and follows best practices:

**File:** [packages/ui/src/components/BudgetCard/](../../packages/ui/src/components/BudgetCard/)

**Pattern to Follow:**
```typescript
// Compound Components Pattern
<BudgetCard.Root>
  <BudgetCard.Header>
    <BudgetCard.Category />
    <BudgetCard.Actions>
      <Button variant="ghost" size="sm">
        <Edit2 className="h-4 w-4" />
      </Button>
    </BudgetCard.Actions>
  </BudgetCard.Header>
  <BudgetCard.Body>
    <BudgetCard.Amounts />
    <BudgetCard.ProgressBar />
  </BudgetCard.Body>
  <BudgetCard.Footer>
    <BudgetCard.StatusBadge />
  </BudgetCard.Footer>
</BudgetCard.Root>
```

**Button Standards:**
- ✅ Edit: `variant="ghost"` + `size="sm"` + `<Edit2 />` icon
- ✅ Delete: `variant="ghost"` + `size="sm"` + `<Trash2 />` icon (red text)
- ✅ Primary Action: `variant="default"` + `size="sm"`

### Current BoletoCard Structure
**File:** [packages/web/src/modules/boletos/components/BoletoCard.tsx](../../packages/web/src/modules/boletos/components/BoletoCard.tsx)

**Issues to Fix:**
1. Not using Compound Components (single monolithic component)
2. Buttons inconsistent with design system
3. Status colors hardcoded (should use theme)
4. Missing hover states
5. Poor spacing and alignment

## Requisitos Funcionais

### UI Consistency
1. **Button Patterns** (MUST)
   - "Pagar" → `variant="default"` + `size="sm"` + DollarSign icon
   - "Marcar Pago" → `variant="outline"` + `size="sm"` + Check icon
   - "Editar" → `variant="ghost"` + `size="sm"` + Edit2 icon
   - "Excluir" → `variant="ghost"` + `size="sm"` + Trash2 icon (red)

2. **Status Colors** (MUST)
   - Pendente: `bg-yellow-100 text-yellow-800`
   - Pago: `bg-green-100 text-green-800`
   - Vencido: `bg-red-100 text-red-800`
   - Cancelado: `bg-gray-100 text-gray-800`

3. **Layout Structure** (SHOULD)
   - Header: Title + Status Badge + Actions
   - Body: Amount + Due Date + Supplier
   - Footer: Type Badge + Recurrent Badge + Days Remaining

### Responsive Design
- Mobile (< 640px): Stack buttons vertically
- Tablet (640-1024px): 2 buttons per row
- Desktop (> 1024px): All buttons horizontal

### Accessibility
- ARIA labels for icon-only buttons
- Focus states visible
- Color contrast > 4.5:1
- Keyboard navigation

## Cenários de Teste (QUX)

### Visual Testing
- ✅ Card matches BudgetCard/GoalCard design
- ✅ Buttons use consistent variants
- ✅ Status badges use correct colors
- ✅ Hover states work smoothly
- ✅ Focus states visible

### Responsive Testing
- ✅ Mobile (375px): Layout doesn't break
- ✅ Tablet (768px): Optimal button arrangement
- ✅ Desktop (1920px): Proper spacing maintained

### Edge Cases
- ⚠️ Very long boleto description (truncate with ellipsis)
- ⚠️ Very long supplier name (truncate)
- ⚠️ Boleto with all badges (pendente + recorrente + vencendo)
- ⚠️ Disabled buttons (boleto pago/cancelado)

### Error Conditions
- ❌ Missing status → default to "pendente"
- ❌ Invalid date → show "Data inválida"
- ❌ Negative amount → show warning color

### Performance
- 📊 Card render < 16ms (60fps)
- 📊 Hover animation smooth (no jank)
- 📊 List of 50 cards < 500ms

### Accessibility
- ♿ Screen reader: All info announced correctly
- ♿ Keyboard: Tab through all buttons
- ♿ Color blind: Status distinguishable by text
- ♿ High contrast mode: All elements visible

## Implementação (QCODE)

### Option 1: Quick Fix (Recommended for Now)
Update existing BoletoCard.tsx to match design system patterns.

**Estimated Time:** 2-3 hours

**Changes:**
```typescript
// packages/web/src/modules/boletos/components/BoletoCard.tsx

import { Button, Card } from '@my-billings/ui';
import { DollarSign, Check, Edit2, Trash2, Calendar, Building2 } from 'lucide-react';

export const BoletoCard = ({ boleto, onPay, onMarkPaid, onEdit, onDelete }: Props) => {
  const statusColors = {
    pendente: 'bg-yellow-100 text-yellow-800',
    pago: 'bg-green-100 text-green-800',
    vencido: 'bg-red-100 text-red-800',
    cancelado: 'bg-gray-100 text-gray-800',
  };

  return (
    <Card.Root className="p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg line-clamp-1">{boleto.descricao}</h3>
          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${statusColors[boleto.status]}`}>
            {boleto.status}
          </span>
        </div>

        {/* Actions - Ghost buttons */}
        <div className="flex gap-1 ml-2">
          <Button variant="ghost" size="sm" onClick={() => onEdit(boleto)}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(boleto._id)}>
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-gray-600 text-sm">Valor</span>
          <span className="font-bold text-lg">{formatCurrency(boleto.valor)}</span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-gray-500" />
          <span className="text-gray-600">Vencimento:</span>
          <span className="font-medium">{formatDate(boleto.dataVencimento)}</span>
        </div>

        {boleto.fornecedor && (
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600 line-clamp-1">{boleto.fornecedor}</span>
          </div>
        )}
      </div>

      {/* Footer - Primary Actions */}
      {boleto.status === 'pendente' && (
        <div className="flex gap-2 mt-4 pt-3 border-t">
          <Button variant="default" size="sm" onClick={() => onPay(boleto)} className="flex-1">
            <DollarSign className="h-4 w-4 mr-1" />
            Pagar
          </Button>
          <Button variant="outline" size="sm" onClick={() => onMarkPaid(boleto)} className="flex-1">
            <Check className="h-4 w-4 mr-1" />
            Marcar Pago
          </Button>
        </div>
      )}
    </Card.Root>
  );
};
```

### Option 2: Compound Components (Future - Issue #023)
Refactor BoletoCard to use Compound Components pattern like BudgetCard.

**Estimated Time:** 6-8 hours

**Deferred** - Create separate issue #023 for this architectural improvement.

## Arquivos a Modificar

```
packages/web/src/modules/boletos/components/
  BoletoCard.tsx                # Main file to update
  BoletoCard.module.css         # Remove if using Tailwind (SHOULD)
```

## Critérios de Aceitação

1. ✅ Buttons match design system patterns (ghost, default, outline)
2. ✅ Status badges use correct theme colors
3. ✅ Card layout consistent with BudgetCard/GoalCard
4. ✅ Responsive on mobile (375px+)
5. ✅ Hover states smooth and intuitive
6. ✅ Accessibility: ARIA labels, focus states, keyboard nav
7. ✅ Performance: 50 cards render < 500ms
8. ✅ No TypeScript errors
9. ✅ Biome checks pass

## Testes (QCHECK)

### Visual Regression Tests
1. Screenshot comparison with BudgetCard
2. Test on Chrome, Firefox, Safari
3. Test on iPhone, Android, iPad

### Manual Testing Checklist
- [ ] Open `/boletos` page
- [ ] Verify card layout matches design system
- [ ] Check button variants (ghost, default, outline)
- [ ] Test hover states on all buttons
- [ ] Test responsive layout (resize browser)
- [ ] Verify status badge colors
- [ ] Test keyboard navigation (Tab, Enter)
- [ ] Test with screen reader (VoiceOver/NVDA)

### Performance Testing
```bash
# Lighthouse audit
npm run lighthouse -- /boletos

# Expected scores:
# - Performance: > 90
# - Accessibility: > 95
# - Best Practices: > 90
```

## Dependências

- #012 (Gestão de Boletos) - Base implementation
- #015 (Compound Components) - Design pattern reference

## Referências

- [BudgetCard Component](../../packages/ui/src/components/BudgetCard/)
- [BoletoCard Current](../../packages/web/src/modules/boletos/components/BoletoCard.tsx)
- [CLAUDE.md](../../CLAUDE.md) - C-4 (Composable Components), C-9 (Early Returns)
- [Tailwind Colors](https://tailwindcss.com/docs/customizing-colors)

---

## Status

**Status:** 🟡 TO DO
**Prioridade:** P1 - High
**Tempo Estimado:** 3-4 hours
**Blocked By:** None
