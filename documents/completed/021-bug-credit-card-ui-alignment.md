# Issue #021: Bug - Credit Card UI Alignment and Width Issues

**Prioridade:** P1 (High)
**Tipo:** Bug/UX
**Estimativa:** 2-3 horas

## Objetivo

Fix alignment issues in credit card (cartão) UI component where main content is not displayed using the full width of the card, resulting in poor visual hierarchy and wasted space.

## Descrição do Problema

The CartaoListItem component has layout issues where:
1. **Content not full-width:** Main content area doesn't utilize available card width
2. **Poor alignment:** Financial info (fatura, limite, disponível) cramped and misaligned
3. **Buttons too large:** Edit/Delete buttons take up unnecessary horizontal space
4. **Inconsistent with other cards:** Doesn't match BudgetCard/GoalCard patterns

**Visual Issue:**
```
Current (Bad):
┌────────────────────────────────────────────┐
│ Nubank Visa ••••1234          [Editar] [Deletar] │
│ Crédito                                    │
│ Fatura: R$ 1.200,00  ← Cramped in small area
│ Limite: R$ 5.000,00                        │
│ Disponível: R$ 3.800,00                    │
└────────────────────────────────────────────┘
         ↑ Not using full width
```

**Expected (Good):**
```
┌────────────────────────────────────────────┐
│ Nubank Visa ••••1234          [👁] [🗑]     │
│ Crédito                                    │
│                                            │
│ Fatura Atual:                  R$ 1.200,00 │
│ Limite:                        R$ 5.000,00 │
│ Disponível:                    R$ 3.800,00 │
│ [███████░░░░░░░░░░░░░░░░░░░] 24% utilizado │
│                                            │
│ Fecha dia 10 • Vence dia 20                │
└────────────────────────────────────────────┘
         ↑ Full width, clean spacing
```

**Impact:**
- 📱 **Mobile:** Even worse on small screens (cramped)
- 👁️ **Readability:** Hard to scan financial information
- 🎨 **Consistency:** Breaks design language
- ⚡ **Usability:** Important info not prominent

## Root Cause Analysis (QPLAN)

### Current Implementation
**File:** [packages/web/src/modules/cartoes/components/CartaoList.tsx](../../packages/web/src/modules/cartoes/components/CartaoList.tsx)

**Issues (Lines 57-127):**

1. **Flex Layout Problem (Line 57):**
```typescript
<div className="flex justify-between items-start">
  <div className="flex-1">  {/* ← flex-1 is correct */}
    {/* Content here */}
  </div>
  <div className="flex gap-2">  {/* ← Buttons here take fixed space */}
    <Button variant="secondary">Editar</Button>  {/* ← Too wide */}
    <Button variant="danger">Deletar</Button>
  </div>
</div>
```

**Problem:** Buttons with text labels take ~160px, leaving less space for content.

2. **Financial Info Layout (Lines 69-83):**
```typescript
<div className="flex justify-between text-sm">
  <span className="text-gray-600">Fatura Atual:</span>
  <span className="font-semibold">{formatCurrency(faturaData.faturaAtual)}</span>
</div>
```

**Problem:** `justify-between` causes labels and values to stick to edges, not aligned in columns.

3. **Progress Bar Sizing (Lines 83-94):**
```typescript
<div className="w-full bg-gray-200 rounded-full h-2 mt-2">
  {/* ... */}
</div>
```

**Problem:** Progress bar full width, but financial info above is cramped (inconsistent spacing).

### Reference: BudgetCard Implementation
**File:** [packages/ui/src/components/BudgetCard/BudgetCard.tsx](../../packages/ui/src/components/BudgetCard/)

**Better Pattern:**
```typescript
// Header with icon buttons
<BudgetCard.Header>
  <BudgetCard.Actions>
    <Button variant="ghost" size="sm">
      <Edit2 className="h-4 w-4" />  {/* ← Icon only, compact */}
    </Button>
  </BudgetCard.Actions>
</BudgetCard.Header>

// Body with full-width content
<BudgetCard.Body>
  <BudgetCard.Amounts />  {/* ← Full width */}
  <BudgetCard.ProgressBar />
</BudgetCard.Body>
```

## Requisitos Funcionais

### Layout Structure
1. **Header Section:**
   - Card name + bandeira + últimos dígitos (left)
   - Icon-only action buttons (right, compact)
   - Tipo badge (Crédito/Débito/Crédito e Débito)

2. **Body Section (Full Width):**
   - Financial info in aligned columns
   - Progress bar (full width)
   - Usage percentage
   - Dates (fecha/vence)

3. **Button Improvements:**
   - Use icon-only buttons (Edit2, Trash2)
   - `variant="ghost"` + `size="sm"`
   - Tooltip on hover (optional)

### Alignment Standards
- **Label/Value Pairs:** Use grid or table-like layout
- **Progress Bar:** Full width with proper spacing
- **Buttons:** Icon-only, right-aligned, 32px each

## Cenários de Teste (QUX)

### Visual Testing
- ✅ Card uses full available width
- ✅ Financial info aligned in columns
- ✅ Progress bar spans full width
- ✅ Buttons compact (icon-only)
- ✅ Matches BudgetCard visual style

### Responsive Testing
- ✅ Mobile (375px): Layout doesn't break
- ✅ Tablet (768px): Optimal spacing
- ✅ Desktop (1920px): Not overly wide

### Edge Cases
- ⚠️ Very long card name (truncate with ellipsis)
- ⚠️ Large fatura value (R$ 100.000,00+) → still aligned
- ⚠️ 0% usage → progress bar shows correctly
- ⚠️ 100%+ usage → progress bar capped at 100%

### Error Conditions
- ❌ Missing faturaData → show placeholder
- ❌ Null limite → hide limit info
- ❌ Invalid percentage → default to 0%

## Implementação (QCODE)

### Step 1: Update Button Layout
```typescript
// packages/web/src/modules/cartoes/components/CartaoList.tsx

import { Edit2, Trash2 } from 'lucide-react';

const CartaoListItem = ({ cartao, onEdit, onDelete, isDeleting }: Props) => {
  return (
    <div className="border rounded-lg p-4">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{cartao.nome}</h3>
          <p className="text-sm text-gray-600">
            {getBandeiraLabel(cartao.bandeira)} •••• {cartao.ultimosDigitos}
          </p>
          <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-md mt-1">
            {getTipoLabel(cartao.tipo)}
          </span>
        </div>

        {/* Icon-only buttons - compact! */}
        <div className="flex gap-1 ml-2">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onDelete} disabled={isDeleting}>
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      </div>

      {/* Body - Full width financial info */}
      {cartao.tipo !== 'debito' && cartao.limite && faturaData && (
        <div className="space-y-2 mt-4">
          {/* Aligned columns for financial data */}
          <div className="grid grid-cols-2 gap-x-4 text-sm">
            <span className="text-gray-600">Fatura Atual:</span>
            <span className="font-semibold text-right">
              {formatCurrency(faturaData.faturaAtual)}
            </span>

            <span className="text-gray-600">Limite:</span>
            <span className="text-right">{formatCurrency(cartao.limite)}</span>

            <span className="text-gray-600">Disponível:</span>
            <span className="text-green-600 text-right">
              {formatCurrency(faturaData.limiteDisponivel)}
            </span>
          </div>

          {/* Progress bar - full width */}
          <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
            <div
              className={`h-2 rounded-full transition-all ${
                faturaData.percentualUso >= 80
                  ? 'bg-red-500'
                  : faturaData.percentualUso >= 50
                    ? 'bg-orange-500'
                    : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(faturaData.percentualUso, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 text-center">
            {faturaData.percentualUso.toFixed(1)}% utilizado
          </p>

          {shouldShowAlert && (
            <p className="text-xs text-orange-600 font-semibold text-center mt-2">
              ⚠️ Limite próximo de ser atingido!
            </p>
          )}
        </div>
      )}

      {/* Footer - Dates */}
      {cartao.diaFechamento && cartao.diaVencimento && (
        <p className="text-sm text-gray-600 mt-3 pt-3 border-t text-center">
          Fecha dia {cartao.diaFechamento} • Vence dia {cartao.diaVencimento}
        </p>
      )}

      {!cartao.ativo && (
        <span className="inline-block px-2 py-1 text-xs bg-red-100 text-red-700 rounded-md mt-2">
          Inativo
        </span>
      )}
    </div>
  );
};
```

### Key Changes:
1. ✅ **Buttons:** Icon-only with `Edit2`/`Trash2` (4×4 icons)
2. ✅ **Grid Layout:** Financial data in 2-column grid for alignment
3. ✅ **Text Alignment:** Values right-aligned for better readability
4. ✅ **Full Width:** Progress bar and content use full card width
5. ✅ **Spacing:** Consistent padding and margins
6. ✅ **Badges:** Tipo and status as inline badges

### Step 2: Add Tooltips (Optional Enhancement)
```typescript
import { Tooltip } from '@my-billings/ui';

<Tooltip content="Editar cartão">
  <Button variant="ghost" size="sm" onClick={onEdit}>
    <Edit2 className="h-4 w-4" />
  </Button>
</Tooltip>
```

## Arquivos a Modificar

```
packages/web/src/modules/cartoes/components/
  CartaoList.tsx                    # Update layout (Lines 47-130)
```

## Critérios de Aceitação

1. ✅ Card content uses full width
2. ✅ Financial data aligned in columns (label left, value right)
3. ✅ Buttons compact (icon-only, ~32px each)
4. ✅ Progress bar spans full width with proper spacing
5. ✅ Matches BudgetCard/GoalCard visual style
6. ✅ Responsive on mobile (375px+)
7. ✅ No layout breaks or overflow
8. ✅ TypeScript: 0 errors
9. ✅ Biome checks pass

## Testes (QCHECK)

### Visual Regression Testing
- [ ] Open `/cartoes` page
- [ ] Verify card width uses full available space
- [ ] Check financial data alignment (labels vs values)
- [ ] Verify buttons are icon-only and compact
- [ ] Compare with BudgetCard visual style (should match)

### Responsive Testing
- [ ] Resize browser to 375px (mobile)
- [ ] Verify layout doesn't break
- [ ] Check financial data still readable
- [ ] Test on iPhone 12/13 (390px)
- [ ] Test on iPad (768px)

### Edge Cases
- [ ] Test with very long card name (should truncate)
- [ ] Test with R$ 100.000,00+ fatura (alignment OK)
- [ ] Test with 0% usage (progress bar shows)
- [ ] Test with 120% usage (capped at 100%)
- [ ] Test inactive card (badge shows correctly)

### Performance
```bash
# Lighthouse audit
npm run lighthouse -- /cartoes

# Expected:
# - Performance: > 90
# - Accessibility: > 95
```

## Dependências

- #005 (Contas e Cartões) - Base implementation

## Referências

- [CartaoList.tsx](../../packages/web/src/modules/cartoes/components/CartaoList.tsx)
- [BudgetCard](../../packages/ui/src/components/BudgetCard/) - Reference pattern
- [CLAUDE.md](../../CLAUDE.md) - C-4 (Composable), C-9 (Early Returns)
- [lucide-react Icons](https://lucide.dev/) - Edit2, Trash2

---

## Status

**Status:** 🟡 TO DO
**Prioridade:** P1 - High
**Tempo Estimado:** 2-3 hours
**Blocked By:** None
**Quick Win:** Simple layout fix with big UX impact
