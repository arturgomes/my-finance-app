# Issue #022: Feature - Metas Deposit Button (Register Transaction)

**Prioridade:** P1 (High)
**Tipo:** Feature
**Estimativa:** 4-5 horas

## Objetivo

Add "Adicionar Depósito" button to metas (goals) cards in the Planejamento section, allowing users to register deposits as transactions that automatically update goal progress.

## Descrição

Currently, users can create financial goals (metas) and track progress, but there's no quick way to add deposits directly from the goal card. This feature adds a button to:
1. **Open deposit modal** from goal card
2. **Register transaction** (type: receita, categoria: goal-specific)
3. **Update goal progress** automatically
4. **Improve workflow** (fewer clicks to complete common action)

**Impact:**
- ⚡ **Faster Workflow:** Add deposits without navigation
- 📈 **Better Tracking:** Deposits linked to goals automatically
- ✅ **Goal Completion:** Encourages regular contributions
- 🎯 **User Engagement:** More interactive goal management

## Requisitos Funcionais

### Button Placement
**Location:** GoalCard component, footer section

**Visual:**
```
┌─────────────────────────────────────────┐
│ Meta: Viagem para Europa               │
│ Status: Em andamento                   │
│                                         │
│ [████████████░░░░░░] 65%               │
│ R$ 6.500,00 de R$ 10.000,00            │
│                                         │
│ Data alvo: 31/12/2025                  │
│ Restantes: 45 dias                     │
│                                         │
│ ┌────────────────────────────────────┐ │
│ │ [+] Adicionar Depósito             │ │
│ └────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### Button Specifications
- **Label:** "Adicionar Depósito" or "Depositar"
- **Icon:** PlusCircle or TrendingUp
- **Variant:** `default` (primary action)
- **Size:** `sm`
- **Visibility:** Only on goals with `status === 'em_andamento'`
- **Disabled:** If goal status is `concluida` or `cancelada`

### Deposit Modal
**Modal should contain:**
1. **Goal Name** (read-only, display only)
2. **Deposit Amount** (input, required, > 0)
3. **Date** (input, default: today)
4. **Description** (textarea, optional, e.g., "Salário de outubro")
5. **Category** (select, optional, default: goal's category or "Depósito de Meta")
6. **Conta** (select, optional, source account)
7. **Submit Button:** "Confirmar Depósito"
8. **Cancel Button:** "Cancelar"

### Business Rules
1. **Transaction Creation:**
   - Type: `receita` (income)
   - Categoria: goal's `categoriaId` OR new category "Depósito de Meta"
   - Tags: [`meta:${goalId}`, goal name]
   - Status: `efetivada` (confirmed immediately)
   - MeioPagamento: based on selected conta (or "transferencia")

2. **Goal Update:**
   - Add transaction amount to `valorAtual`
   - Recalculate `percentual` progress
   - If `valorAtual >= valorAlvo`:
     - Update status to `concluida`
     - Set `dataConclusao` to today
     - Show celebration toast 🎉

3. **Cache Invalidation:**
   - Invalidate `['metas']` query
   - Invalidate `['transacoes']` query
   - Invalidate `['dashboard']` query (if using goal stats)

4. **Validation:**
   - Amount > 0
   - Amount ≤ 1,000,000 (sanity check)
   - Date not in future (warning, allow override)
   - If amount completes goal → show confirmation "Isso completará sua meta!"

## Análise de Padrões (QPLAN)

### Similar Implementation: Empréstimo Payment
**Reference:** [PagarParcelaDialog](../../packages/web/src/modules/emprestimos/components/PagarParcelaDialog.tsx)

**Pattern:**
```typescript
// 1. Button on card
<Button onClick={() => setDepositModalOpen(true)}>Adicionar Depósito</Button>

// 2. Modal component
<DepositoMetaDialog
  meta={meta}
  open={depositModalOpen}
  onClose={() => setDepositModalOpen(false)}
/>

// 3. Mutation hook
const { mutate: addDeposit } = useAddDepositToMeta();

// 4. On success
toast.success('Depósito adicionado! Meta atualizada.');
if (meta.valorAtual >= meta.valorAlvo) {
  toast.success('🎉 Parabéns! Meta concluída!');
}
```

### Backend API Endpoint (May Need to Create)
**Option 1:** Reuse existing transaction creation
```
POST /api/transacoes
{
  "tipo": "receita",
  "valor": 500,
  "data": "2025-10-15",
  "descricao": "Depósito para Viagem",
  "categoriaId": "<categoriaId>",
  "tags": ["meta:<metaId>", "Viagem para Europa"],
  "status": "efetivada"
}

Then update meta:
PUT /api/planejamento/metas/:id
{
  "valorAtual": meta.valorAtual + 500
}
```

**Option 2:** New dedicated endpoint (recommended)
```
POST /api/planejamento/metas/:id/deposito
{
  "valor": 500,
  "data": "2025-10-15",
  "descricao": "Depósito para Viagem",
  "contaId": "<contaId>"  // optional
}

Response:
{
  "meta": { ...updatedMeta },
  "transacao": { ...createdTransaction }
}
```

**Backend Logic (to implement):**
```typescript
// packages/api/src/services/meta.service.ts

export const addDepositToMeta = async (
  metaId: MetaId,
  {
    valor,
    data,
    descricao,
    contaId,
  }: AddDepositRequest
): Promise<{ meta: Meta; transacao: Transacao }> => {
  // 1. Find meta
  const meta = await MetaModel.findById(metaId);
  if (!meta) throw new Error('Meta não encontrada');
  if (meta.status !== 'em_andamento') {
    throw new Error('Meta não está em andamento');
  }

  // 2. Create transaction
  const transacao = await createTransacao({
    tipo: 'receita',
    valor,
    data: data || new Date(),
    descricao: descricao || `Depósito para ${meta.descricao}`,
    categoriaId: meta.categoriaId || '<default-deposit-category>',
    tags: [`meta:${metaId}`, meta.descricao],
    status: 'efetivada',
    meioPagamento: contaId ? 'transferencia' : 'dinheiro',
    contaId,
    usuarioId: meta.usuarioId,
  });

  // 3. Update meta
  const novoValorAtual = meta.valorAtual + valor;
  const concluida = novoValorAtual >= meta.valorAlvo;

  meta.valorAtual = novoValorAtual;
  if (concluida) {
    meta.status = 'concluida';
    meta.dataConclusao = new Date();
  }
  await meta.save();

  // 4. Return both
  return { meta, transacao };
};
```

## Cenários de Teste (QUX)

### Happy Path
- ✅ User sees goal with `status: 'em_andamento'`
- ✅ Clicks "Adicionar Depósito"
- ✅ Modal opens with pre-filled goal name
- ✅ Enters R$ 500,00 → description → clicks "Confirmar"
- ✅ Toast: "Depósito adicionado! Meta atualizada."
- ✅ Goal card updates: progress increases
- ✅ New transaction appears in transaction list

### Edge Cases
- ⚠️ Deposit completes goal (valorAtual >= valorAlvo)
  - Show confirmation: "Isso completará sua meta! Continuar?"
  - On success: "🎉 Parabéns! Meta concluída!"
  - Update status to `concluida`
  - Hide "Adicionar Depósito" button

- ⚠️ Deposit exceeds goal (e.g., R$ 5.000 deposit on R$ 500 remaining)
  - Allow but show warning: "Depósito excede meta em R$ 4.500"
  - Meta status → `concluida`

- ⚠️ Goal already completed (`status: 'concluida'`)
  - Button hidden

- ⚠️ Very large deposit (> R$ 100.000)
  - Show confirmation: "Confirmar depósito de R$ 100.000?"

- ⚠️ Future date selected
  - Show warning: "Data no futuro. Confirmar?"
  - Allow (user may want to schedule)

### Error Conditions
- ❌ Amount ≤ 0 → Show validation error "Valor deve ser maior que zero"
- ❌ API error → Toast: "Erro ao adicionar depósito. Tente novamente."
- ❌ Meta not found → Toast: "Meta não encontrada"
- ❌ Network timeout → Show retry button

### Performance
- 📊 Modal open < 100ms
- 📊 Deposit request < 500ms
- 📊 Goal card update < 300ms
- 📊 Transaction creation < 300ms

### UX Considerations
- 💡 Loading state on submit button
- 💡 Disable button during request (prevent double-submit)
- 💡 Success animation (checkmark or confetti if completed)
- 💡 Auto-close modal after success (1s delay)
- 💡 Show updated progress immediately (optimistic update)
- 💡 Focus on amount input when modal opens

## Implementação (QCODE)

### Step 1: Create Backend Endpoint
```typescript
// packages/api/src/routes/planejamento.routes.ts

fastify.post(
  '/metas/:id/deposito',
  {
    preHandler: [authMiddleware],
    schema: {
      params: { id: { type: 'string' } },
      body: {
        type: 'object',
        required: ['valor'],
        properties: {
          valor: { type: 'number', minimum: 0.01, maximum: 1000000 },
          data: { type: 'string', format: 'date' },
          descricao: { type: 'string' },
          contaId: { type: 'string' },
        },
      },
    },
  },
  async (request, reply) => {
    const { id } = request.params;
    const { valor, data, descricao, contaId } = request.body;

    const result = await addDepositToMeta(asMetaId(id), {
      valor,
      data: data ? new Date(data) : new Date(),
      descricao,
      contaId: contaId ? asContaId(contaId) : undefined,
      usuarioId: request.user.id,
    });

    return reply.code(201).send(result);
  }
);
```

### Step 2: Create Service Function
```typescript
// packages/api/src/services/meta.service.ts

export const addDepositToMeta = async (
  metaId: MetaId,
  {
    valor,
    data,
    descricao,
    contaId,
    usuarioId,
  }: AddDepositRequest
): Promise<{ meta: Meta; transacao: Transacao }> => {
  // Implementation as shown above in "Backend Logic"
};
```

### Step 3: Create Frontend Hook
```typescript
// packages/web/src/modules/planning/hooks/useMetas.ts

export const useAddDepositToMeta = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async ({
      metaId,
      valor,
      data,
      descricao,
      contaId,
    }: AddDepositRequest) => {
      const response = await api.post(`/api/planejamento/metas/${metaId}/deposito`, {
        valor,
        data,
        descricao,
        contaId,
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['metas'] });
      queryClient.invalidateQueries({ queryKey: ['transacoes'] });

      toast.success('Depósito adicionado! Meta atualizada.');

      if (data.meta.status === 'concluida') {
        toast.success('🎉 Parabéns! Meta concluída!', { duration: 5000 });
      }
    },
    onError: (error) => {
      toast.error('Erro ao adicionar depósito. Tente novamente.');
      console.error('Deposit error:', error);
    },
  });
};
```

### Step 4: Create DepositoMetaDialog Component
```typescript
// packages/web/src/modules/planning/components/DepositoMetaDialog.tsx

import { useState } from 'react';
import { Dialog, Button, Input, Textarea, Select } from '@my-billings/ui';
import { useAddDepositToMeta } from '../hooks/useMetas';
import { useContas } from '@/modules/contas/hooks/useContas';
import type { Meta } from '@my-billings/shared/types';

type Props = {
  meta: Meta;
  open: boolean;
  onClose: () => void;
};

export const DepositoMetaDialog = ({ meta, open, onClose }: Props) => {
  const [valor, setValor] = useState<number>(0);
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [descricao, setDescricao] = useState('');
  const [contaId, setContaId] = useState<string>('');

  const { data: contas } = useContas();
  const { mutate: addDeposit, isPending } = useAddDepositToMeta();

  const valorRestante = meta.valorAlvo - meta.valorAtual;
  const willComplete = valor >= valorRestante;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (valor <= 0) {
      toast.error('Valor deve ser maior que zero');
      return;
    }

    addDeposit(
      {
        metaId: meta._id,
        valor,
        data,
        descricao: descricao || `Depósito para ${meta.descricao}`,
        contaId: contaId || undefined,
      },
      {
        onSuccess: () => {
          onClose();
          // Reset form
          setValor(0);
          setDescricao('');
          setContaId('');
        },
      }
    );
  };

  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Adicionar Depósito</Dialog.Title>
          <Dialog.Description>Meta: {meta.descricao}</Dialog.Description>
        </Dialog.Header>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Progress Info */}
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-gray-700">
                Progresso: {formatCurrency(meta.valorAtual)} / {formatCurrency(meta.valorAlvo)}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Faltam {formatCurrency(valorRestante)} para completar
              </p>
            </div>

            {/* Amount Input */}
            <div>
              <label className="text-sm font-medium">Valor do Depósito *</label>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                value={valor || ''}
                onChange={(e) => setValor(parseFloat(e.target.value))}
                placeholder="R$ 0,00"
                required
                autoFocus
              />
              {willComplete && valor > 0 && (
                <p className="text-sm text-green-600 mt-1">
                  ✓ Isso completará sua meta!
                </p>
              )}
            </div>

            {/* Date Input */}
            <div>
              <label className="text-sm font-medium">Data</label>
              <Input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium">Descrição (opcional)</label>
              <Textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Salário de outubro"
                rows={2}
              />
            </div>

            {/* Account Select */}
            <div>
              <label className="text-sm font-medium">Conta de Origem (opcional)</label>
              <Select.Root value={contaId} onValueChange={setContaId}>
                <Select.Trigger>
                  <Select.Value placeholder="Selecione uma conta" />
                </Select.Trigger>
                <Select.Content>
                  {contas?.map((conta) => (
                    <Select.Item key={conta._id} value={conta._id}>
                      {conta.nome}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
            </div>

            <p className="text-sm text-gray-600">
              ℹ️ Uma transação de receita será criada automaticamente.
            </p>
          </div>

          <Dialog.Footer className="mt-6">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Processando...' : 'Confirmar Depósito'}
            </Button>
          </Dialog.Footer>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
};
```

### Step 5: Update GoalCard Component
```typescript
// packages/web/src/modules/planning/components/GoalCard.tsx

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { DepositoMetaDialog } from './DepositoMetaDialog';

export const GoalCard = ({ meta, progresso, onEdit, onDelete }: Props) => {
  const [depositModalOpen, setDepositModalOpen] = useState(false);

  return (
    <>
      <Card.Root className="p-4">
        {/* ... existing header and body ... */}

        {/* Footer - Add Deposit Button */}
        {meta.status === 'em_andamento' && (
          <Card.Footer className="mt-4 pt-3 border-t">
            <Button
              variant="default"
              size="sm"
              onClick={() => setDepositModalOpen(true)}
              className="w-full"
            >
              <PlusCircle className="h-4 w-4 mr-1" />
              Adicionar Depósito
            </Button>
          </Card.Footer>
        )}
      </Card.Root>

      <DepositoMetaDialog
        meta={meta}
        open={depositModalOpen}
        onClose={() => setDepositModalOpen(false)}
      />
    </>
  );
};
```

## Arquivos a Criar/Modificar

```
packages/api/src/
  routes/
    planejamento.routes.ts                          # Add POST /metas/:id/deposito
  services/
    meta.service.ts                                 # Add addDepositToMeta()

packages/shared/src/types/
  meta.types.ts                                     # Add AddDepositRequest type

packages/web/src/modules/planning/
  hooks/
    useMetas.ts                                     # Add useAddDepositToMeta()
  components/
    GoalCard.tsx                                    # Modify: Add button
    DepositoMetaDialog.tsx                          # Create: Deposit modal
```

## Critérios de Aceitação

1. ✅ "Adicionar Depósito" button visible on active goals
2. ✅ Button hidden on completed/canceled goals
3. ✅ Modal opens with pre-filled goal info
4. ✅ Deposit creates transaction automatically
5. ✅ Goal progress updates after deposit
6. ✅ Completing goal shows celebration toast 🎉
7. ✅ Goal status → `concluida` when target reached
8. ✅ Transaction tagged with goal ID
9. ✅ Loading states during request
10. ✅ Error handling with user-friendly messages

## Testes (QCHECK)

### Manual Testing
- [ ] Navigate to Planejamento page
- [ ] Verify "Adicionar Depósito" button on active goals
- [ ] Click button → modal opens
- [ ] Fill R$ 500 → submit
- [ ] Verify toast "Depósito adicionado!"
- [ ] Verify goal progress updated (e.g., 50% → 55%)
- [ ] Check transaction list → new receita appears
- [ ] Test completing goal (deposit remaining amount)
- [ ] Verify celebration toast 🎉
- [ ] Verify button hides after completion

### Edge Case Testing
- [ ] Test deposit exceeding goal (R$ 5.000 on R$ 500 remaining)
- [ ] Test very large deposit (> R$ 100.000)
- [ ] Test zero/negative amount (should show error)
- [ ] Test future date (should warn but allow)
- [ ] Test network error (disconnect → retry)

### Backend Testing
```typescript
// meta.service.spec.ts
describe('addDepositToMeta', () => {
  it('should create transaction and update goal', async () => {
    const meta = await createMeta({ valorAlvo: 1000, valorAtual: 500 });

    const result = await addDepositToMeta(meta._id, {
      valor: 200,
      usuarioId: meta.usuarioId,
    });

    expect(result.meta.valorAtual).toBe(700);
    expect(result.transacao.valor).toBe(200);
    expect(result.transacao.tipo).toBe('receita');
  });

  it('should complete goal when deposit reaches target', async () => {
    const meta = await createMeta({ valorAlvo: 1000, valorAtual: 900 });

    const result = await addDepositToMeta(meta._id, { valor: 100 });

    expect(result.meta.status).toBe('concluida');
    expect(result.meta.dataConclusao).toBeDefined();
  });
});
```

## Dependências

- #008 (Planejamento e Orçamento) - Base meta implementation
- #004 (Gestão de Transações) - Transaction creation

## Referências

- [GoalCard](../../packages/web/src/modules/planning/components/GoalCard.tsx)
- [meta.service.ts](../../packages/api/src/services/meta.service.ts)
- [PagarParcelaDialog](../../packages/web/src/modules/emprestimos/components/PagarParcelaDialog.tsx) - Pattern reference
- [CLAUDE.md](../../CLAUDE.md) - C-1 (TDD), C-3 (Pure Functions)

---

## Status

**Status:** 🟡 TO DO
**Prioridade:** P1 - High
**Tempo Estimado:** 4-5 hours (2h backend + 2-3h frontend)
**Blocked By:** None
**Key Feature:** Completes goal management workflow
