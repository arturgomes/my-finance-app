# Issue #019: Feature - Empréstimos Action Buttons (Details & Pay Next Installment)

**Prioridade:** P1 (High)
**Tipo:** Feature
**Estimativa:** 4-6 horas

## Objetivo

Add action buttons to empréstimos cards to view details and pay the next pending installment directly from the card interface.

## Descrição

Currently, empréstimo cards display basic information but lack interactive buttons for common actions:
1. **View Details:** See full empréstimo information (all installments, payment history)
2. **Pay Next Installment:** Quick access to pay the next unpaid installment

**Impact:**
- ⚡ **Faster Workflow:** Users can pay installments without navigation
- 📊 **Better Visibility:** Quick access to payment history
- ✅ **Improved UX:** Reduces clicks to complete common tasks
- 🎯 **Task Completion:** Encourages on-time payments

## Requisitos Funcionais

### Action Buttons
1. **"Ver Detalhes" Button**
   - Label: "Ver Detalhes" or icon (Eye)
   - Action: Navigate to `/emprestimos/{id}` (details page)
   - Variant: `ghost` + `size="sm"`
   - Always visible

2. **"Pagar Próxima Parcela" Button**
   - Label: "Pagar Próxima" or "Pagar" with installment number
   - Action: Open payment modal for next unpaid installment
   - Variant: `default` + `size="sm"`
   - Visible only if: `status !== 'quitado'` AND has unpaid installments
   - Disabled if: No more installments to pay OR all paid

### Business Rules
- **Next Installment:** First installment with `status !== 'paga'`, ordered by `dataVencimento`
- **Payment Modal:** Reuse existing payment logic from empréstimo service
- **After Payment:**
  - Create transaction (type: despesa, categoria: "Empréstimos")
  - Update installment status to "paga"
  - Update empréstimo status to "quitado" if all installments paid
  - Invalidate React Query cache
  - Show toast notification "Parcela X/Y paga com sucesso!"

### UI Placement
```
┌─────────────────────────────────────┐
│ Empréstimo Card                     │
│                                     │
│ Descrição: Empréstimo Pessoal       │
│ Valor Total: R$ 10.000,00           │
│ Parcelas: 8/12 pagas                │
│ Próximo Vencimento: 15/11/2025      │
│                                     │
│ ┌────────────────────────────────┐ │
│ │ [Eye] Ver Detalhes  [Pay] Pagar│ │
│ │             Próxima Parcela    │ │
│ └────────────────────────────────┘ │
└─────────────────────────────────────┘
```

## Análise de Padrões (QPLAN)

### Similar Implementation: Boleto Payment
**Reference:** [PagarBoletoDialog](../../packages/web/src/modules/boletos/components/PagarBoletoDialog.tsx)

**Pattern to Follow:**
```typescript
// 1. Button triggers modal
<Button onClick={() => setPaymentModalOpen(true)}>Pagar</Button>

// 2. Modal shows payment form
<PagarBoletoDialog
  boleto={boleto}
  open={paymentModalOpen}
  onClose={() => setPaymentModalOpen(false)}
/>

// 3. On submit, call mutation
const { mutate: pagarBoleto } = usePagarBoleto();
pagarBoleto({ boletoId, contaId, dataPagamento });

// 4. Show toast on success/error
toast.success('Boleto pago com sucesso!');
```

### Existing Empréstimo Service
**File:** [packages/api/src/services/emprestimo.service.ts](../../packages/api/src/services/emprestimo.service.ts)

**Function:** `payInstallment(parcelaId, contaId?, dataPagamento?)`
- Lines 131-198: Complete payment logic
- Creates transaction automatically
- Updates installment and empréstimo status
- Returns `{ parcela, transacao }`

### Frontend Hook (To Create)
**File:** [packages/web/src/modules/emprestimos/hooks/useEmprestimos.ts](../../packages/web/src/modules/emprestimos/hooks/useEmprestimos.ts)

**Required Hook:**
```typescript
export const usePayInstallment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      parcelaId,
      contaId,
      dataPagamento,
    }: PayInstallmentRequest) => {
      const response = await api.post(`/api/emprestimos/parcelas/${parcelaId}/pagar`, {
        contaId,
        dataPagamento,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emprestimos'] });
      queryClient.invalidateQueries({ queryKey: ['parcelas'] });
    },
  });
};
```

## Cenários de Teste (QUX)

### Happy Path
- ✅ User sees empréstimo card with 4/12 parcelas pagas
- ✅ Clicks "Ver Detalhes" → navigates to `/emprestimos/{id}`
- ✅ Clicks "Pagar Próxima Parcela" → modal opens with parcela #5
- ✅ Selects conta, data → clicks "Confirmar Pagamento"
- ✅ Toast: "Parcela 5/12 paga com sucesso!"
- ✅ Card updates: "5/12 parcelas pagas"
- ✅ Next installment now shows parcela #6

### Edge Cases
- ⚠️ Empréstimo quitado (all paid) → Hide "Pagar" button, show "Quitado" badge
- ⚠️ Only 1 installment remaining → Button shows "Pagar Última Parcela"
- ⚠️ Next installment overdue → Button shows urgency (red color)
- ⚠️ Multiple empréstimos on screen → Each card independent state
- ⚠️ Payment in progress → Button disabled, shows loading spinner

### Error Conditions
- ❌ API error on payment → Show toast "Erro ao pagar parcela"
- ❌ Installment not found → Show toast "Parcela não encontrada"
- ❌ Network timeout → Show toast "Verifique sua conexão"
- ❌ Invalid conta selected → API returns 400 → Show error message

### Performance
- 📊 Modal open < 100ms
- 📊 Payment request < 500ms (backend guaranteed)
- 📊 Card update after payment < 300ms
- 📊 List of 20 cards with buttons < 600ms

### UX Considerations
- 💡 Loading state on "Pagar" button during request
- 💡 Disable button after payment (prevent double-click)
- 💡 Success animation (checkmark) after payment
- 💡 Auto-close modal after success (1s delay)
- 💡 Confirmation dialog before payment (optional)

## Implementação (QCODE)

### Step 1: Create useEmprestimos Hook
```typescript
// packages/web/src/modules/emprestimos/hooks/useEmprestimos.ts

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Emprestimo, Parcela, PayInstallmentRequest } from '@my-billings/shared/types';

export const useEmprestimos = (filters?: EmprestimoFilters) => {
  return useQuery({
    queryKey: ['emprestimos', filters],
    queryFn: async () => {
      const response = await api.get('/api/emprestimos', { params: filters });
      return response.data;
    },
  });
};

export const usePayInstallment = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async ({ parcelaId, contaId, dataPagamento }: PayInstallmentRequest) => {
      const response = await api.post(`/api/emprestimos/parcelas/${parcelaId}/pagar`, {
        contaId,
        dataPagamento: dataPagamento || new Date().toISOString(),
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['emprestimos'] });
      queryClient.invalidateQueries({ queryKey: ['parcelas'] });
      toast.success(`Parcela ${data.parcela.numeroParcela} paga com sucesso!`);
    },
    onError: (error) => {
      toast.error('Erro ao pagar parcela. Tente novamente.');
      console.error('Payment error:', error);
    },
  });
};

export const useEmprestimoById = (id: string) => {
  return useQuery({
    queryKey: ['emprestimo', id],
    queryFn: async () => {
      const response = await api.get(`/api/emprestimos/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};
```

### Step 2: Create PagarParcelaDialog Component
```typescript
// packages/web/src/modules/emprestimos/components/PagarParcelaDialog.tsx

import { useState } from 'react';
import { Dialog, Button, Select } from '@my-billings/ui';
import { usePayInstallment } from '../hooks/useEmprestimos';
import { useContas } from '@/modules/contas/hooks/useContas';
import type { Parcela } from '@my-billings/shared/types';

type Props = {
  parcela: Parcela;
  open: boolean;
  onClose: () => void;
};

export const PagarParcelaDialog = ({ parcela, open, onClose }: Props) => {
  const [contaId, setContaId] = useState<string>('');
  const [dataPagamento, setDataPagamento] = useState(new Date().toISOString().split('T')[0]);

  const { data: contas } = useContas();
  const { mutate: payInstallment, isPending } = usePayInstallment();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    payInstallment(
      { parcelaId: parcela._id, contaId: contaId || undefined, dataPagamento },
      { onSuccess: () => onClose() }
    );
  };

  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Pagar Parcela {parcela.numeroParcela}</Dialog.Title>
        </Dialog.Header>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Valor</label>
              <p className="text-2xl font-bold">{formatCurrency(parcela.valor)}</p>
            </div>

            <div>
              <label className="text-sm font-medium">Data de Pagamento</label>
              <input
                type="date"
                value={dataPagamento}
                onChange={(e) => setDataPagamento(e.target.value)}
                className="w-full border rounded px-3 py-2"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Conta para Débito (opcional)</label>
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
              ℹ️ Uma transação de despesa será criada automaticamente na categoria "Empréstimos".
            </p>
          </div>

          <Dialog.Footer className="mt-6">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Processando...' : 'Confirmar Pagamento'}
            </Button>
          </Dialog.Footer>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
};
```

### Step 3: Update EmprestimoCard Component
```typescript
// packages/web/src/modules/emprestimos/components/EmprestimoCard.tsx

import { useState } from 'react';
import { Button, Card } from '@my-billings/ui';
import { Eye, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PagarParcelaDialog } from './PagarParcelaDialog';

type Props = {
  emprestimo: Emprestimo;
};

export const EmprestimoCard = ({ emprestimo }: Props) => {
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const navigate = useNavigate();

  // Find next unpaid installment
  const nextParcela = emprestimo.parcelas
    ?.filter((p) => p.status !== 'paga')
    .sort((a, b) => new Date(a.dataVencimento).getTime() - new Date(b.dataVencimento).getTime())[0];

  const isQuitado = emprestimo.status === 'quitado';

  return (
    <>
      <Card.Root className="p-4">
        <Card.Header>
          <h3 className="font-semibold text-lg">{emprestimo.descricao}</h3>
          <span className={`badge ${isQuitado ? 'badge-success' : 'badge-warning'}`}>
            {emprestimo.status}
          </span>
        </Card.Header>

        <Card.Body>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Valor Total:</span>
              <span className="font-bold">{formatCurrency(emprestimo.valorTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Parcelas Pagas:</span>
              <span>{emprestimo.parcelasPagas}/{emprestimo.numeroParcelas}</span>
            </div>
            {nextParcela && (
              <div className="flex justify-between">
                <span className="text-gray-600">Próximo Vencimento:</span>
                <span>{formatDate(nextParcela.dataVencimento)}</span>
              </div>
            )}
          </div>
        </Card.Body>

        <Card.Footer className="flex gap-2 mt-4 pt-3 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/emprestimos/${emprestimo._id}`)}
            className="flex-1"
          >
            <Eye className="h-4 w-4 mr-1" />
            Ver Detalhes
          </Button>

          {!isQuitado && nextParcela && (
            <Button
              variant="default"
              size="sm"
              onClick={() => setPaymentModalOpen(true)}
              className="flex-1"
            >
              <CreditCard className="h-4 w-4 mr-1" />
              Pagar Próxima
            </Button>
          )}
        </Card.Footer>
      </Card.Root>

      {nextParcela && (
        <PagarParcelaDialog
          parcela={nextParcela}
          open={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
        />
      )}
    </>
  );
};
```

## Arquivos a Criar/Modificar

```
packages/web/src/modules/emprestimos/
  hooks/
    useEmprestimos.ts                           # Create: hooks for emprestimos + payment
  components/
    EmprestimoCard.tsx                          # Modify: Add action buttons
    PagarParcelaDialog.tsx                      # Create: Payment modal
    EmprestimoDetailsPage.tsx                   # Create (future): Details page
```

## Critérios de Aceitação

1. ✅ "Ver Detalhes" button navigates to `/emprestimos/{id}`
2. ✅ "Pagar Próxima" button opens payment modal
3. ✅ Modal shows correct next unpaid installment
4. ✅ Payment creates transaction automatically
5. ✅ Card updates after payment (parcelas pagas count)
6. ✅ Button hidden when empréstimo quitado
7. ✅ Toast notifications on success/error
8. ✅ Loading states during payment
9. ✅ No TypeScript errors
10. ✅ Biome checks pass

## Testes (QCHECK)

### Manual Testing
- [ ] Navigate to empréstimos page
- [ ] Verify "Ver Detalhes" button present on all cards
- [ ] Click "Ver Detalhes" → navigates to details page
- [ ] Verify "Pagar Próxima" button present on active empréstimos
- [ ] Click "Pagar Próxima" → modal opens with correct parcela
- [ ] Fill payment form → submit
- [ ] Verify toast "Parcela X paga com sucesso!"
- [ ] Verify card updates (parcelas count increases)
- [ ] Verify button hides when empréstimo quitado

### Edge Case Testing
- [ ] Test empréstimo with 1 parcela remaining
- [ ] Test empréstimo quitado (button should hide)
- [ ] Test payment error (disconnect network)
- [ ] Test multiple cards (each independent)

## Dependências

- #006 (Empréstimos) - Base implementation
- #012 (Gestão de Boletos) - Pattern reference (payment modal)

## Referências

- [emprestimo.service.ts](../../packages/api/src/services/emprestimo.service.ts#L131-198)
- [PagarBoletoDialog](../../packages/web/src/modules/boletos/components/PagarBoletoDialog.tsx)
- [CLAUDE.md](../../CLAUDE.md) - C-3 (Pure Functions), C-4 (Composable)

---

## Status

**Status:** 🟡 TO DO
**Prioridade:** P1 - High
**Tempo Estimado:** 4-6 hours
**Blocked By:** None
