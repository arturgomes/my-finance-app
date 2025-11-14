# BudgetCard - Compound Component

A flexible, composable BudgetCard component built with the Compound Component Pattern.

## Features

✅ **No Prop Drilling** - Budget data flows through React Context
✅ **Flexible Composition** - Mix and match subcomponents in any order
✅ **Type-Safe** - Full TypeScript support with context validation
✅ **Reusable Parts** - Individual components can be used elsewhere
✅ **Tested** - 39 unit tests with 100% pass rate
✅ **Documented** - 9 Storybook stories with examples
✅ **Smart Status** - Automatic status calculation (no-limite, proximo-limite, estourado)
✅ **Visual Feedback** - Color-coded progress bars and status badges

## Basic Usage

```tsx
import { BudgetCard } from '@my-billings/ui';

<BudgetCard.Root budget={budget}>
  <BudgetCard.Header>
    <BudgetCard.Category />
    <BudgetCard.StatusBadge />
  </BudgetCard.Header>

  <BudgetCard.Body>
    <BudgetCard.ProgressBar />
    <BudgetCard.Amounts />
    <BudgetCard.Period />
  </BudgetCard.Body>

  <BudgetCard.Footer>
    <BudgetCard.TransactionCount />
    <BudgetCard.Actions
      onEdit={handleEdit}
      onDelete={handleDelete}
      onViewTransactions={handleViewTransactions}
    />
  </BudgetCard.Footer>
</BudgetCard.Root>
```

## API Reference

### BudgetCard.Root

**Props:**
- `budget: Budget` (required) - The budget data
- `children: React.ReactNode` (required) - Child components
- `className?: string` - Additional CSS classes

Provides budget context to all child components. Automatically calculates:
- `percentual` - Percentage of budget used (gasto/limite * 100)
- `status` - Budget status: `'no-limite'` (<80%), `'proximo-limite'` (≥80%), `'estourado'` (≥100%)
- `saldo` - Remaining budget (limite - gasto)

### BudgetCard.Category

Renders `budget.categoria` with optional icon.

**Props:**
- `className?: string` - Additional CSS classes

**Behavior:**
- Shows icon (if `budget.icon` is provided)
- Shows category name

### BudgetCard.StatusBadge

Renders status badge with appropriate color and label.

**Props:**
- `className?: string` - Additional CSS classes

**Status Labels:**
- `no-limite` → "No Limite" (green)
- `proximo-limite` → "Próximo ao Limite" (yellow)
- `estourado` → "Estourado" (red)

### BudgetCard.ProgressBar

Renders progress bar showing percentage of budget used.

**Props:**
- `showLabel?: boolean` - Show "Progresso" label (default: true)
- `className?: string` - Additional CSS classes

**Behavior:**
- Color changes based on status (green/yellow/red)
- Width capped at 100% (even if estourado)
- Shows percentage text next to bar

### BudgetCard.Amounts

Renders gasto, limite, and saldo with formatting.

**Props:**
- `className?: string` - Additional CSS classes

**Behavior:**
- All amounts formatted as BRL currency (R$ 1.000,00)
- Saldo colored green (positive) or red (negative)

### BudgetCard.Period

Renders budget period.

**Props:**
- `className?: string` - Additional CSS classes

**Behavior:**
- Shows "Período: {budget.periodo}"

### BudgetCard.TransactionCount

Renders transaction count with proper pluralization.

**Props:**
- `className?: string` - Additional CSS classes

**Behavior:**
- Shows "{count} transação" (singular) or "{count} transações" (plural)
- Only renders if `budget.transacoes` is defined
- Returns null if undefined

### BudgetCard.Actions

Renders action buttons.

**Props:**
- `onEdit?: (id: string) => void` - Edit callback
- `onDelete?: (id: string) => void` - Delete callback
- `onViewTransactions?: (id: string) => void` - View transactions callback
- `className?: string` - Additional CSS classes

**Behavior:**
- Only renders buttons for provided callbacks
- Passes `budget.id` to all callbacks

### Layout Components

#### BudgetCard.Header
**Props:** `children`, `className`

#### BudgetCard.Body
**Props:** `children`, `className`

#### BudgetCard.Footer
**Props:** `children`, `className`

## Advanced Examples

### Minimal Layout

```tsx
<BudgetCard.Root budget={budget}>
  <BudgetCard.Category />
  <BudgetCard.ProgressBar />
  <BudgetCard.Amounts />
</BudgetCard.Root>
```

### Custom Layout

```tsx
<BudgetCard.Root budget={budget}>
  {/* Status badge first */}
  <div className="mb-3 flex justify-end">
    <BudgetCard.StatusBadge />
  </div>

  {/* Category and amounts side by side */}
  <div className="mb-3 flex items-center justify-between">
    <BudgetCard.Category />
    <div className="text-right">
      <div className="text-sm text-gray-600">Gasto/Limite</div>
      <div className="text-lg font-bold text-gray-900">
        R$ {budget.gasto} / R$ {budget.limite}
      </div>
    </div>
  </div>

  {/* Progress bar without label */}
  <BudgetCard.ProgressBar showLabel={false} />

  {/* Period and transaction count */}
  <div className="flex justify-between">
    <BudgetCard.Period />
    <BudgetCard.TransactionCount />
  </div>
</BudgetCard.Root>
```

### Read-Only Card (No Actions)

```tsx
<BudgetCard.Root budget={budget}>
  <BudgetCard.Header>
    <BudgetCard.Category />
    <BudgetCard.StatusBadge />
  </BudgetCard.Header>

  <BudgetCard.Body>
    <BudgetCard.ProgressBar />
    <BudgetCard.Amounts />
    <BudgetCard.Period />
  </BudgetCard.Body>

  <BudgetCard.Footer>
    <BudgetCard.TransactionCount />
  </BudgetCard.Footer>
</BudgetCard.Root>
```

### Compact Card (Dashboard View)

```tsx
<BudgetCard.Root budget={budget}>
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <BudgetCard.Category />
      <BudgetCard.StatusBadge />
    </div>
    <BudgetCard.ProgressBar showLabel={false} />
  </div>
</BudgetCard.Root>
```

## Context Validation

All `BudgetCard.*` components (except `Root`) **must** be used within `BudgetCard.Root`. Using them outside will throw a runtime error:

```tsx
// ❌ This will throw an error
<BudgetCard.Category />

// ✅ This works
<BudgetCard.Root budget={budget}>
  <BudgetCard.Category />
</BudgetCard.Root>
```

## Budget Type

```typescript
type Budget = {
  id: string;
  categoria: string;      // Category name (e.g., "Alimentação")
  limite: number;         // Budget limit in cents
  gasto: number;          // Amount spent in cents
  periodo: string;        // Period label (e.g., "Janeiro 2025")
  cor?: string;           // Optional color (not used yet)
  icon?: string;          // Optional emoji icon (e.g., "🍔")
  transacoes?: number;    // Optional transaction count
};
```

## Status Calculation

The Root component automatically calculates status based on percentage:

```typescript
const percentual = limite > 0 ? (gasto / limite) * 100 : 0;

const status: BudgetStatus =
  percentual >= 100 ? 'estourado' :
  percentual >= 80 ? 'proximo-limite' :
  'no-limite';
```

## Benefits

1. **Eliminates Prop Drilling**
   - Budget data passed once to Root
   - All subcomponents read from context
   - Actions receive only callbacks

2. **Flexible Layout**
   - Reorder components freely
   - Omit components you don't need
   - Add custom elements between components

3. **Reusable Parts**
   - Use `BudgetCard.ProgressBar` in other components
   - Use `BudgetCard.StatusBadge` standalone
   - Mix with other components

4. **Type-Safe**
   - TypeScript infers budget type
   - Context provides autocomplete
   - Runtime validation ensures proper usage

5. **Maintainable**
   - Single source of truth (Root)
   - Easy to add new subcomponents
   - Clear component boundaries

6. **Smart Calculations**
   - Status automatically computed
   - Saldo automatically computed
   - Percentual automatically computed
   - No manual calculations needed

## Files

```
BudgetCard/
├── BudgetCard.tsx                      # Namespace export
├── BudgetCard.types.ts                 # TypeScript types
├── BudgetCard.context.ts               # Context + hook
├── BudgetCard.spec.tsx                 # 39 unit tests
├── BudgetCard.stories.tsx              # 9 Storybook stories
├── README.md                           # This file
├── BudgetCardRoot.tsx                  # Root provider
├── BudgetCardHeader.tsx                # Layout component
├── BudgetCardBody.tsx                  # Layout component
├── BudgetCardFooter.tsx                # Layout component
├── BudgetCardCategory.tsx              # Category component
├── BudgetCardProgressBar.tsx           # Progress bar component
├── BudgetCardAmounts.tsx               # Amounts component
├── BudgetCardStatusBadge.tsx           # Status badge component
├── BudgetCardPeriod.tsx                # Period component
├── BudgetCardTransactionCount.tsx      # Transaction count component
├── BudgetCardActions.tsx               # Actions component
└── index.ts                            # Re-exports
```

## Testing

Run tests:
```bash
cd packages/ui
npm test BudgetCard.spec.tsx
```

View Storybook:
```bash
cd packages/ui
npm run storybook
```

Navigate to `Domain/BudgetCard` in Storybook sidebar.

## Examples in Storybook

1. **Default** - Complete structure (No Limite)
2. **ProximoLimite** - Near budget limit (warning state)
3. **Estourado** - Over budget limit (error state)
4. **Minimal** - Only essential components
5. **WithoutIcon** - Category without icon
6. **CustomLayout** - Demonstrates composition flexibility
7. **WithoutActions** - Card without action buttons
8. **Interactive** - With working callbacks
9. **Comparison** - Multiple budgets side by side

## Migration Guide

If you have existing BudgetCard usage in `packages/web`, you can migrate to this compound component pattern for more flexibility.

### Before (Monolithic Component)

```tsx
<BudgetCard
  budget={budget}
  onEdit={handleEdit}
  onDelete={handleDelete}
/>
```

### After (Compound Component)

```tsx
<BudgetCard.Root budget={budget}>
  <BudgetCard.Header>
    <BudgetCard.Category />
    <BudgetCard.StatusBadge />
  </BudgetCard.Header>

  <BudgetCard.Body>
    <BudgetCard.ProgressBar />
    <BudgetCard.Amounts />
  </BudgetCard.Body>

  <BudgetCard.Footer>
    <BudgetCard.Actions
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  </BudgetCard.Footer>
</BudgetCard.Root>
```

## Edge Cases

The component handles several edge cases gracefully:

1. **Zero Limite** - Shows 0% without divide-by-zero errors
2. **Very High Percentages** - Shows actual percentage (e.g., 5000%) but caps progress bar at 100%
3. **Missing Icon** - Category renders without icon
4. **Missing Transacoes** - TransactionCount renders null
5. **Negative Saldo** - Shown in red with proper formatting

## Performance

- No unnecessary re-renders (Context only changes when budget prop changes)
- Calculations memoized in Root component
- Small bundle size (~2-3 KB gzipped)
- No external dependencies beyond React
