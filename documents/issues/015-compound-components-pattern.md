# Issue #015: Refatoração para Compound Component Pattern

**Prioridade:** P2 (Refatoração Arquitetural)
**Tipo:** Enhancement / Technical Debt
**Estimativa:** 10-14 dias

## Objetivo

Criar um novo pacote `packages/ui` com biblioteca de componentes UI reutilizáveis seguindo **Compound Component Pattern** com Context API, eliminando prop drilling e melhorando composabilidade, manutenibilidade e experiência do desenvolvedor. Todos os componentes devem ser documentados e testados visualmente usando **Storybook.js**.

## Novos Requisitos

### 1. Migração para Ark UI

Utilizar **[Ark UI](https://ark-ui.com/)** como base para os componentes UI, aproveitando seus componentes headless, acessíveis e com Compound Component Pattern nativo.

**Por que Ark UI?**
- ✅ **Headless:** Sem estilos pré-definidos, totalmente customizável com Tailwind
- ✅ **Acessível:** WAI-ARIA compliant, keyboard navigation, screen reader support
- ✅ **Compound Components:** Já usa o padrão que queremos implementar
- ✅ **Type-safe:** TypeScript first, types auto-gerados
- ✅ **Framework agnostic:** Funciona com React, Solid, Vue
- ✅ **Tree-shakeable:** Importações seletivas, bundle pequeno
- ✅ **Mantido:** Criado pela equipe do Chakra UI (alta qualidade)

**Componentes Ark UI a usar:**
```tsx
import { Dialog } from '@ark-ui/react'  // Para Sheet/Modal
import { Combobox } from '@ark-ui/react'  // Para Select avançado
import { NumberInput } from '@ark-ui/react'  // Para inputs numéricos
import { Popover } from '@ark-ui/react'  // Para tooltips/popovers
import { Tabs } from '@ark-ui/react'  // Para tabs
```

**Exemplo de uso (Dialog/Sheet):**
```tsx
// Ark UI já usa Compound Component Pattern!
<Dialog.Root>
  <Dialog.Trigger>Abrir</Dialog.Trigger>
  <Dialog.Backdrop />
  <Dialog.Positioner>
    <Dialog.Content>
      <Dialog.Title>Título</Dialog.Title>
      <Dialog.Description>Descrição</Dialog.Description>
      <Dialog.CloseTrigger>X</Dialog.CloseTrigger>
    </Dialog.Content>
  </Dialog.Positioner>
</Dialog.Root>
```

**Estratégia de implementação:**
1. **Usar Ark UI como primitivo:** Componentes complexos (Sheet, Select, Combobox, Dialog)
2. **Criar wrappers customizados:** Adicionar estilos Tailwind e lógica específica
3. **Manter API consistente:** Namespace próprio (`<Sheet.Root>` wraps `<Dialog.Root>`)
4. **Implementar próprios:** Componentes simples (Card, Button) não precisam de Ark UI

### 2. Novo Pacote `packages/ui`

Criar um pacote independente para componentes UI reutilizáveis:

```
packages/
├── api/              # Backend (existente)
├── web/              # Frontend (existente)
├── shared/           # Tipos compartilhados (existente)
├── api-schema/       # Schemas (existente)
└── ui/               # ✨ NOVO: Biblioteca de componentes UI
    ├── src/
    │   ├── components/
    │   │   ├── Card/
    │   │   ├── Sheet/
    │   │   ├── Input/
    │   │   └── ...
    │   ├── hooks/
    │   ├── utils/
    │   └── index.ts
    ├── .storybook/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── README.md
```

**Benefícios:**
- ✅ Componentes UI isolados e reutilizáveis
- ✅ Versionamento independente (`@my-billings/ui`)
- ✅ Pode ser extraído para NPM package futuramente
- ✅ Facilita testes isolados sem dependências de domínio
- ✅ Separação clara entre UI genérica e componentes de negócio

### 3. Storybook.js para Testes e Documentação

Usar Storybook como ferramenta principal para:

**Documentação:**
- Showcase interativo de componentes
- Variantes e estados (hover, disabled, error)
- Props documentation automática (via TypeScript)
- Design tokens (cores, espaçamentos, tipografia)

**Testes Visuais:**
- Visual regression testing (Chromatic opcional)
- Testes de interação (play functions)
- Testes de acessibilidade (a11y addon)
- Testes de responsividade (viewport addon)

**Exemplo de Story:**
```tsx
// Card.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';

const meta: Meta<typeof Card.Root> = {
  title: 'Components/Card',
  component: Card.Root,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Card.Root>;

export const Default: Story = {
  render: () => (
    <Card.Root>
      <Card.Header>
        <Card.Title>Card Title</Card.Title>
        <Card.Description>Card Description</Card.Description>
      </Card.Header>
      <Card.Content>Card Content</Card.Content>
      <Card.Footer>Card Footer</Card.Footer>
    </Card.Root>
  ),
};

export const WithVariants: Story = {
  render: () => (
    <div className="space-y-4">
      <Card.Root variant="default">...</Card.Root>
      <Card.Root variant="bordered">...</Card.Root>
      <Card.Root variant="elevated">...</Card.Root>
    </div>
  ),
};
```

## Contexto

### Estado Atual (Anti-Patterns Identificados)

#### 1. Prop Drilling Excessivo
```tsx
// packages/web/src/modules/transactions/components/TransactionCard.tsx
<TransactionCard
  transaction={transaction}
  onEdit={onEdit}
  onDelete={onDelete}
  onEfetivar={onEfetivar}
  onCancelar={onCancelar}
/>

// Passa TODAS as props para subcomponentes internamente:
<TransactionActions
  transactionId={transaction.id}
  status={transaction.status}
  transaction={transaction}
  onEfetivar={onEfetivar}
  onCancelar={onCancelar}
  onEdit={onEdit}
  onDelete={onDelete}
/>
```

**Problema:** 7 props sendo repassadas, dificultando manutenção e leitura.

#### 2. Componentes Monolíticos com Baixa Composabilidade
```tsx
// packages/web/src/shared/components/ui/Card.tsx
export function Card({ className, children, ...props }: CardProps) { ... }
export function CardHeader({ children, className }: CardHeaderProps) { ... }
export function CardTitle({ children, className }: CardTitleProps) { ... }
export function CardDescription({ children, className }: CardDescriptionProps) { ... }
export function CardContent({ children, className }: CardContentProps) { ... }
export function CardFooter({ children, className }: CardFooterProps) { ... }
```

**Problema:**
- Exports independentes sem namespace
- Sem comunicação entre componentes (props manuais)
- Importações verbosas: `import { Card, CardHeader, CardTitle, CardContent } from '...'`
- Não há validação de hierarquia (CardTitle fora de Card não alerta)

#### 3. Sheet Component sem Context
```tsx
// packages/web/src/shared/components/layout/Sheet.tsx
export function Sheet({ isOpen, onClose, title, children }: SheetProps) {
  // ...
  return (
    <div>
      <SheetBackdrop onClick={onClose} />
      <SheetContent>
        <SheetHeader title={title} onClose={onClose} />
        <SheetBody>{children}</SheetBody>
      </SheetContent>
    </div>
  );
}
```

**Problemas:**
- Componentes internos (`SheetBackdrop`, `SheetHeader`, `SheetBody`) não são expostos
- Usuário não pode customizar layout interno
- Props como `onClose` e `title` são passadas manualmente entre componentes

#### 4. Input/Select com Estrutura Fixa
```tsx
// packages/web/src/shared/components/ui/Input.tsx
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    return (
      <div className="space-y-1">
        {label && <label htmlFor={id}>{label}</label>}
        <input ref={ref} id={id} {...props} />
        {error && <p className="text-red-500">{error}</p>}
      </div>
    );
  }
);
```

**Problemas:**
- Estrutura HTML fixa (label → input → error)
- Impossível adicionar elementos customizados (ícones, tooltips, prefixos)
- Label sempre antes do input
- Error sempre depois do input

#### 5. BudgetCard com Múltiplas Responsabilidades
```tsx
// packages/web/src/modules/planning/components/BudgetCard.tsx
export const BudgetCard = ({
  orcamento,
  categoriaNome,
  consumo,
  percentual,
  cor,
  disponivel,
  onEdit,
  onDelete,
}: BudgetCardProps) => {
  // 130 linhas de código misturando:
  // - Formatação de moeda
  // - Lógica de cores
  // - Lógica de badges
  // - Renderização de layout
}
```

**Problemas:**
- 8 props obrigatórias (prop drilling)
- Formatação e lógica de negócio misturadas com UI
- Impossível reutilizar partes (BudgetProgressBar é o único extraído)
- Teste difícil (precisa mockar 8 props)

### Estado Desejado (Compound Component Pattern)

#### Exemplo 1: TransactionCard Refatorado
```tsx
// ✅ API Desejada
<TransactionCard.Root transaction={transaction}>
  <TransactionCard.Header>
    <TransactionCard.Title />
    <TransactionCard.Badges />
  </TransactionCard.Header>

  <TransactionCard.Body>
    <TransactionCard.Meta />
    <TransactionCard.PaymentDetails />
  </TransactionCard.Body>

  <TransactionCard.Footer>
    <TransactionCard.Amount />
    <TransactionCard.Actions
      onEdit={handleEdit}
      onDelete={handleDelete}
      onEfetivar={handleEfetivar}
    />
  </TransactionCard.Footer>
</TransactionCard.Root>
```

**Benefícios:**
- ✅ Sem prop drilling (transaction via context)
- ✅ Layout flexível (reordenar componentes)
- ✅ Composável (adicionar/remover partes)
- ✅ Type-safe (TypeScript infere transaction do context)

#### Exemplo 2: Card Refatorado
```tsx
// ✅ API Desejada (Namespace + Context)
<Card.Root>
  <Card.Header>
    <Card.Title>Título</Card.Title>
    <Card.Description>Descrição</Card.Description>
  </Card.Header>
  <Card.Content>
    Conteúdo aqui
  </Card.Content>
  <Card.Footer>
    <Button>Ação</Button>
  </Card.Footer>
</Card.Root>
```

**Benefícios:**
- ✅ Namespace claro (`Card.*`)
- ✅ Hierarquia semântica (Header/Content/Footer)
- ✅ Auto-documentado (nomes descritivos)
- ✅ Validação de hierarquia via context

#### Exemplo 3: Sheet Refatorado
```tsx
// ✅ API Desejada
<Sheet.Root open={isOpen} onOpenChange={setIsOpen}>
  <Sheet.Trigger>
    <Button>Abrir</Button>
  </Sheet.Trigger>

  <Sheet.Portal>
    <Sheet.Overlay />
    <Sheet.Content>
      <Sheet.Header>
        <Sheet.Title>Título</Sheet.Title>
        <Sheet.Close />
      </Sheet.Header>
      <Sheet.Body>
        Conteúdo customizável
      </Sheet.Body>
      <Sheet.Footer>
        <Button>Salvar</Button>
      </Sheet.Footer>
    </Sheet.Content>
  </Sheet.Portal>
</Sheet.Root>
```

**Benefícios:**
- ✅ Controle total de layout
- ✅ Trigger declarativo (não precisa gerenciar estado manualmente)
- ✅ Portal para overlay (renderiza fora da hierarquia DOM)
- ✅ Close implícito (não precisa passar `onClose` manualmente)

#### Exemplo 4: Input Refatorado
```tsx
// ✅ API Desejada (Field Pattern)
<Input.Root>
  <Input.Label>
    Email
    <Input.Required />
  </Input.Label>

  <Input.Wrapper>
    <Input.Icon>
      <Mail className="w-4 h-4" />
    </Input.Icon>
    <Input.Field type="email" placeholder="seu@email.com" />
    <Input.Clear />
  </Input.Wrapper>

  <Input.Error />
  <Input.Hint>Digite um email válido</Input.Hint>
</Input.Root>
```

**Benefícios:**
- ✅ Estrutura flexível (reordenar label, input, error)
- ✅ Ícones/prefixos nativos (Input.Icon)
- ✅ Clear button opcional (Input.Clear)
- ✅ Hint text independente de erro (Input.Hint)
- ✅ Estado compartilhado via context (value, error, required)

## Referência: Compound Component Pattern

### Anatomia do Pattern

```tsx
// 1. Context para compartilhar estado
type CardContextValue = {
  variant?: 'default' | 'bordered' | 'elevated';
  padding?: 'sm' | 'md' | 'lg';
};

const CardContext = createContext<CardContextValue | null>(null);

// 2. Hook para consumir context
function useCardContext() {
  const context = useContext(CardContext);
  if (!context) {
    throw new Error('Card.* components must be used within Card.Root');
  }
  return context;
}

// 3. Root Provider
function CardRoot({ variant = 'default', padding = 'md', children }: CardRootProps) {
  return (
    <CardContext.Provider value={{ variant, padding }}>
      <div className={cn('card', variantClasses[variant])}>
        {children}
      </div>
    </CardContext.Provider>
  );
}

// 4. Componentes consumidores
function CardTitle({ children }: CardTitleProps) {
  const { variant } = useCardContext(); // ✅ Sem props!
  return <h3 className={cn('card-title', titleVariants[variant])}>{children}</h3>;
}

// 5. Namespace export
export const Card = {
  Root: CardRoot,
  Header: CardHeader,
  Title: CardTitle,
  Content: CardContent,
  Footer: CardFooter,
};
```

### Princípios Fundamentais

1. **Single Source of Truth:** Estado centralizado no Root via Context
2. **Inversion of Control:** Usuário controla estrutura (ordem, presença de elementos)
3. **Separation of Concerns:** Cada subcomponente tem responsabilidade única
4. **Type Safety:** Context tipado + validação em runtime
5. **Progressive Enhancement:** Funciona sem Context (fallback values)

## Análise Codebase Atual

### Componentes UI (packages/web/src/shared/components/ui)

#### ✅ Candidatos Ideais para Refatoração

| Componente | Linhas | Problema Principal | Prioridade |
|------------|--------|-------------------|------------|
| **Card.tsx** | 58 | Exports independentes, sem namespace | 🔴 P0 |
| **Sheet.tsx** | 105 | Props manuais (title, onClose), componentes internos não expostos | 🔴 P0 |
| **Input.tsx** | 37 | Estrutura fixa, sem ícones/prefixos | 🟡 P1 |
| **Select.tsx** | 53 | Estrutura fixa, sem ícones/grupos | 🟡 P1 |
| **Button.tsx** | 51 | Monolítico (variants inline) | 🟢 P2 |

#### ⚠️ Componentes a Revisar (Prop Drilling)

| Componente | Props Count | Problema |
|------------|-------------|----------|
| **TransactionCard.tsx** | 5 callbacks + 1 objeto | Repassa 7 props para TransactionActions |
| **BudgetCard.tsx** | 8 props | Lógica de formatação + UI misturadas |
| **TransactionActions.tsx** | 6 props | Recebe props redundantes (transaction + transactionId) |

### Padrão Proposto: Component Design System

#### 1. Estrutura do Novo Pacote `packages/ui` (com Ark UI)

```
packages/ui/
├── src/
│   ├── components/
│   │   ├── Card/
│   │   │   ├── Card.tsx              # Namespace export (implementação própria)
│   │   │   ├── CardRoot.tsx          # Provider com context
│   │   │   ├── CardHeader.tsx        # Consume context
│   │   │   ├── CardTitle.tsx
│   │   │   ├── CardDescription.tsx
│   │   │   ├── CardContent.tsx
│   │   │   ├── CardFooter.tsx
│   │   │   ├── Card.types.ts         # Context + Props types
│   │   │   ├── Card.context.ts       # Context + hook
│   │   │   ├── Card.stories.tsx      # ✨ Storybook stories
│   │   │   └── index.ts              # Re-export
│   │   │
│   │   ├── Sheet/
│   │   │   ├── Sheet.tsx             # ✨ Wrapper de @ark-ui/react Dialog
│   │   │   ├── SheetRoot.tsx         # Wraps Dialog.Root
│   │   │   ├── SheetTrigger.tsx      # Wraps Dialog.Trigger
│   │   │   ├── SheetPortal.tsx       # Wraps Dialog.Positioner
│   │   │   ├── SheetOverlay.tsx      # Wraps Dialog.Backdrop (+ Tailwind)
│   │   │   ├── SheetContent.tsx      # Wraps Dialog.Content (+ Tailwind slide-in)
│   │   │   ├── SheetHeader.tsx       # Custom component
│   │   │   ├── SheetTitle.tsx        # Wraps Dialog.Title
│   │   │   ├── SheetClose.tsx        # Wraps Dialog.CloseTrigger
│   │   │   ├── SheetBody.tsx         # Custom component
│   │   │   ├── SheetFooter.tsx       # Custom component
│   │   │   ├── Sheet.types.ts
│   │   │   ├── Sheet.stories.tsx     # ✨ Storybook stories
│   │   │   └── index.ts
│   │   │
│   │   ├── Input/
│   │   │   ├── Input.tsx             # Namespace export
│   │   │   ├── InputRoot.tsx         # Provider (value, error, id)
│   │   │   ├── InputLabel.tsx        # htmlFor via context
│   │   │   ├── InputField.tsx        # <input> com context
│   │   │   ├── InputWrapper.tsx      # Container para ícones
│   │   │   ├── InputIcon.tsx
│   │   │   ├── InputClear.tsx        # Clear button
│   │   │   ├── InputError.tsx        # Mostra error do context
│   │   │   ├── InputHint.tsx
│   │   │   ├── Input.types.ts
│   │   │   ├── Input.context.ts
│   │   │   ├── Input.stories.tsx     # ✨ Storybook stories
│   │   │   └── index.ts
│   │   │
│   │   ├── Select/
│   │   │   ├── Select.tsx            # ✨ Wrapper de @ark-ui/react Combobox ou Select
│   │   │   ├── SelectRoot.tsx        # Wraps Combobox.Root
│   │   │   ├── SelectLabel.tsx       # Wraps Combobox.Label
│   │   │   ├── SelectTrigger.tsx     # Wraps Combobox.Trigger (+ Tailwind)
│   │   │   ├── SelectContent.tsx     # Wraps Combobox.Content (+ Portal)
│   │   │   ├── SelectItem.tsx        # Wraps Combobox.Item
│   │   │   ├── SelectItemGroup.tsx   # Wraps Combobox.ItemGroup
│   │   │   ├── SelectError.tsx       # Custom component
│   │   │   ├── Select.types.ts
│   │   │   ├── Select.stories.tsx    # ✨ Storybook stories
│   │   │   └── index.ts
│   │   │
│   │   └── Button/
│   │       ├── Button.tsx
│   │       ├── Button.types.ts
│   │       ├── Button.stories.tsx
│   │       └── index.ts
│   │
│   ├── hooks/
│   │   ├── useControllableState.ts   # Hook para controlled/uncontrolled
│   │   ├── useId.ts                  # Hook para gerar IDs únicos
│   │   └── index.ts
│   │
│   ├── utils/
│   │   ├── cn.ts                     # className merge (clsx + tailwind-merge)
│   │   ├── compose-refs.ts           # Compose múltiplos refs
│   │   └── index.ts
│   │
│   └── index.ts                      # Barrel export
│
├── .storybook/
│   ├── main.ts                       # Storybook config
│   ├── preview.ts                    # Global decorators/parameters
│   └── preview-head.html             # Custom head tags
│
├── package.json
├── tsconfig.json
├── vite.config.ts                    # Build config
├── tailwind.config.js                # Tailwind para Storybook
├── postcss.config.js
└── README.md
```

#### 2. Domain Components (Refatoração P1)

```
packages/web/src/modules/transactions/components/
├── TransactionCard/
│   ├── TransactionCard.tsx              # Namespace export
│   ├── TransactionCardRoot.tsx          # Provider (transaction)
│   ├── TransactionCardHeader.tsx
│   ├── TransactionCardTitle.tsx         # transaction.descricao via context
│   ├── TransactionCardBadges.tsx        # transaction.status via context
│   ├── TransactionCardBody.tsx
│   ├── TransactionCardMeta.tsx          # transaction.data via context
│   ├── TransactionCardPaymentDetails.tsx
│   ├── TransactionCardFooter.tsx
│   ├── TransactionCardAmount.tsx        # transaction.valor via context
│   ├── TransactionCardActions.tsx       # Apenas callbacks como props
│   ├── TransactionCard.types.ts
│   ├── TransactionCard.context.ts
│   └── index.ts
```

#### 3. Estrutura de Arquivos por Componente

```
ComponentName/
├── ComponentName.tsx         # Namespace export (default)
│   export const ComponentName = {
│     Root: ComponentNameRoot,
│     Header: ComponentNameHeader,
│     ...
│   };
│
├── ComponentNameRoot.tsx     # Provider
├── ComponentNamePart1.tsx    # Subcomponentes
├── ComponentNamePart2.tsx
│
├── ComponentName.types.ts    # Tipos
│   export type ComponentNameContextValue = { ... };
│   export type ComponentNameRootProps = { ... };
│
├── ComponentName.context.ts  # Context + hook
│   export const ComponentNameContext = createContext<...>(...);
│   export const useComponentName = () => { ... };
│
└── index.ts                  # Re-export
    export { ComponentName } from './ComponentName';
    export type * from './ComponentName.types';
```

## Implementação TDD

### Fase 1: Componentes UI Core (P0)

#### 1.1 Card Component

**Testes (Card.spec.tsx):**
```typescript
describe('Card Compound Component', () => {
  describe('Card.Root', () => {
    it('should render children', () => {});
    it('should apply variant classes', () => {});
    it('should apply custom className', () => {});
  });

  describe('Card Context', () => {
    it('should throw error when used outside Root', () => {
      expect(() => render(<Card.Title>Title</Card.Title>))
        .toThrow('Card.* components must be used within Card.Root');
    });

    it('should share variant via context', () => {
      // Card.Title deve aplicar classes baseadas em variant do Root
    });
  });

  describe('Card.Header', () => {
    it('should render with default padding from context', () => {});
    it('should override padding via prop', () => {});
  });

  describe('Composition', () => {
    it('should render complete card structure', () => {
      render(
        <Card.Root variant="elevated">
          <Card.Header>
            <Card.Title>Title</Card.Title>
          </Card.Header>
          <Card.Content>Content</Card.Content>
        </Card.Root>
      );
    });
  });
});
```

**Implementação:**
1. Criar `Card.context.ts` com `CardContext` e `useCardContext()`
2. Criar `CardRoot.tsx` com Provider
3. Refatorar `CardHeader.tsx`, `CardTitle.tsx`, etc. para consumir context
4. Criar `Card.tsx` com namespace export
5. Atualizar `index.ts`
6. **Migrar código existente:** Buscar todos `import { Card, CardHeader }` e refatorar para `Card.Root`, `Card.Header`

#### 1.2 Sheet Component

**Testes (Sheet.spec.tsx):**
```typescript
describe('Sheet Compound Component', () => {
  describe('Sheet.Root', () => {
    it('should manage open state internally', () => {});
    it('should accept controlled open prop', () => {});
    it('should call onOpenChange when state changes', () => {});
  });

  describe('Sheet.Trigger', () => {
    it('should open sheet on click', () => {});
    it('should pass through button props', () => {});
  });

  describe('Sheet.Close', () => {
    it('should close sheet on click', () => {});
    it('should access onClose from context', () => {});
  });

  describe('Sheet Context', () => {
    it('should share open state via context', () => {});
    it('should share onClose via context', () => {});
  });

  describe('Keyboard Navigation', () => {
    it('should close on Escape key', () => {});
    it('should trap focus inside sheet', () => {});
  });

  describe('Accessibility', () => {
    it('should have correct ARIA attributes', () => {});
    it('should lock body scroll when open', () => {});
  });
});
```

**Implementação:**
1. Criar `Sheet.context.ts` com `SheetContext` (open, onOpenChange)
2. Criar `SheetRoot.tsx` com state management
3. Criar `SheetTrigger.tsx` que controla open
4. Criar `SheetClose.tsx` que acessa onClose do context
5. Expor componentes internos (SheetOverlay, SheetHeader, SheetBody)
6. Criar `Sheet.tsx` com namespace export
7. **Migrar código existente:** Buscar `<Sheet isOpen={...} onClose={...}>` e refatorar

#### 1.3 Input Component

**Testes (Input.spec.tsx):**
```typescript
describe('Input Compound Component', () => {
  describe('Input.Root', () => {
    it('should generate unique id if not provided', () => {});
    it('should share id via context', () => {});
    it('should share value and error via context', () => {});
  });

  describe('Input.Label', () => {
    it('should use htmlFor from context', () => {});
    it('should show required indicator when required', () => {});
  });

  describe('Input.Field', () => {
    it('should use id from context', () => {});
    it('should apply error styles when error in context', () => {});
    it('should forward ref', () => {});
  });

  describe('Input.Error', () => {
    it('should render error from context', () => {});
    it('should not render when no error', () => {});
  });

  describe('Input.Icon', () => {
    it('should render icon inside wrapper', () => {});
    it('should position left by default', () => {});
    it('should position right when side="right"', () => {});
  });

  describe('Input.Clear', () => {
    it('should clear value on click', () => {});
    it('should only show when value is not empty', () => {});
  });

  describe('Composition', () => {
    it('should render flexible layout', () => {
      render(
        <Input.Root>
          <Input.Label>Email</Input.Label>
          <Input.Wrapper>
            <Input.Icon><Mail /></Input.Icon>
            <Input.Field type="email" />
            <Input.Clear />
          </Input.Wrapper>
          <Input.Error />
          <Input.Hint>Digite um email válido</Input.Hint>
        </Input.Root>
      );
    });
  });
});
```

### Fase 2: Domain Components (P1)

#### 2.1 TransactionCard Component

**Testes (TransactionCard.spec.tsx):**
```typescript
describe('TransactionCard Compound Component', () => {
  const mockTransaction = {
    id: '123',
    descricao: 'Teste',
    valor: 100,
    tipo: 'despesa',
    status: 'pendente',
    // ...
  };

  describe('TransactionCard.Root', () => {
    it('should provide transaction via context', () => {});
    it('should throw error if transaction is null', () => {});
  });

  describe('TransactionCard.Title', () => {
    it('should render transaction.descricao from context', () => {
      render(
        <TransactionCard.Root transaction={mockTransaction}>
          <TransactionCard.Title />
        </TransactionCard.Root>
      );
      expect(screen.getByText('Teste')).toBeInTheDocument();
    });
  });

  describe('TransactionCard.Amount', () => {
    it('should render transaction.valor from context', () => {});
    it('should apply red color for despesa', () => {});
    it('should apply green color for receita', () => {});
  });

  describe('TransactionCard.Actions', () => {
    it('should only require callback props', () => {
      const onEdit = vi.fn();
      render(
        <TransactionCard.Root transaction={mockTransaction}>
          <TransactionCard.Actions onEdit={onEdit} />
        </TransactionCard.Root>
      );
      // Não precisa passar transaction como prop!
    });
  });

  describe('Composition Flexibility', () => {
    it('should allow custom layout', () => {
      render(
        <TransactionCard.Root transaction={mockTransaction}>
          <TransactionCard.Amount />  {/* Invertido! */}
          <TransactionCard.Title />
          <TransactionCard.Actions onEdit={vi.fn()} />
        </TransactionCard.Root>
      );
    });
  });
});
```

## Cenários de Teste (QUX)

### Happy Path

#### HU-1: Desenvolvedor usa Card com namespace
```tsx
import { Card } from '@/components/ui/Card';

<Card.Root variant="elevated">
  <Card.Header>
    <Card.Title>Título</Card.Title>
  </Card.Header>
  <Card.Content>Conteúdo</Card.Content>
</Card.Root>
```
**Resultado:** ✅ Componente renderiza corretamente, variant aplicado via context

#### HU-2: Desenvolvedor customiza layout de Input
```tsx
<Input.Root>
  <Input.Wrapper>
    <Input.Icon><Search /></Input.Icon>
    <Input.Field placeholder="Buscar..." />
  </Input.Wrapper>
  <Input.Label>Busca</Input.Label>  {/* Label DEPOIS do input */}
</Input.Root>
```
**Resultado:** ✅ Layout customizado funciona, label conectado via htmlFor

#### HU-3: Desenvolvedor adiciona elemento custom em TransactionCard
```tsx
<TransactionCard.Root transaction={transaction}>
  <TransactionCard.Header>
    <TransactionCard.Title />
    <MyCustomBadge />  {/* Componente próprio */}
  </TransactionCard.Header>
  <TransactionCard.Body>
    <TransactionCard.Meta />
  </TransactionCard.Body>
</TransactionCard.Root>
```
**Resultado:** ✅ Componente custom acessa transaction via `useTransactionCard()` hook

### Edge Cases

#### EU-1: Componente usado fora de Root
```tsx
<Card.Title>Título órfão</Card.Title>  // Sem Card.Root!
```
**Resultado:** ⚠️ Error: "Card.* components must be used within Card.Root"

#### EU-2: Múltiplos Roots aninhados
```tsx
<Card.Root variant="elevated">
  <Card.Root variant="bordered">  {/* Root dentro de Root */}
    <Card.Title>Qual context usar?</Card.Title>
  </Card.Root>
</Card.Root>
```
**Resultado:** ✅ Context mais próximo vence (bordered), sem conflito

#### EU-3: Sheet com Trigger e open controlado
```tsx
<Sheet.Root open={isOpen} onOpenChange={setIsOpen}>
  <Sheet.Trigger>Abrir</Sheet.Trigger>  {/* Trigger + open controlado */}
</Sheet.Root>
```
**Resultado:** ✅ Trigger atualiza estado via onOpenChange, funciona normalmente

### Error Conditions

#### ER-1: Context undefined por typo
```tsx
const CardContext = createContext<CardContextValue | undefined>(undefined);

function useCardContext() {
  const context = useContext(CardContext);
  // ❌ ERRO: Esqueceu validação!
  return context;
}
```
**Resultado:** ❌ TypeScript permite `context.variant` mesmo sendo undefined, runtime error

**Solução:** ✅ Sempre validar:
```typescript
function useCardContext() {
  const context = useContext(CardContext);
  if (!context) {
    throw new Error('Card.* components must be used within Card.Root');
  }
  return context;
}
```

#### ER-2: TransactionCard.Root sem transaction
```tsx
<TransactionCard.Root transaction={null}>  {/* null! */}
  <TransactionCard.Title />
</TransactionCard.Root>
```
**Resultado:** ⚠️ Runtime error ao acessar transaction.descricao

**Solução:** ✅ Validar no Root:
```typescript
function TransactionCardRoot({ transaction, children }: TransactionCardRootProps) {
  if (!transaction) {
    throw new Error('TransactionCard.Root requires a valid transaction');
  }
  // ...
}
```

### Performance Scenarios

#### PF-1: Context re-render desnecessário
```tsx
function CardRoot({ children }: CardRootProps) {
  // ❌ ERRO: Novo objeto a cada render
  return (
    <CardContext.Provider value={{ variant: 'default', padding: 'md' }}>
      {children}
    </CardContext.Provider>
  );
}
```
**Resultado:** ⚠️ Todos os consumidores re-renderizam a cada render do Root

**Solução:** ✅ Usar useMemo:
```typescript
function CardRoot({ variant = 'default', padding = 'md', children }: CardRootProps) {
  const contextValue = useMemo(() => ({ variant, padding }), [variant, padding]);
  return (
    <CardContext.Provider value={contextValue}>
      {children}
    </CardContext.Provider>
  );
}
```

#### PF-2: Lista de TransactionCards
```tsx
{transactions.map(transaction => (
  <TransactionCard.Root key={transaction.id} transaction={transaction}>
    <TransactionCard.Header>
      <TransactionCard.Title />
    </TransactionCard.Header>
  </TransactionCard.Root>
))}
```
**Resultado:** ✅ Cada card tem context isolado, sem prop drilling

### Security Considerations

#### SC-1: XSS em transaction.descricao
```tsx
<TransactionCard.Root transaction={{ descricao: '<script>alert(1)</script>' }}>
  <TransactionCard.Title />  {/* Renderiza HTML raw? */}
</TransactionCard.Root>
```
**Resultado:** ✅ React escapa automaticamente, sem XSS

#### SC-2: Context injection attack
```tsx
// Atacante tenta sobrescrever context
<CardContext.Provider value={maliciousValue}>
  <Card.Title />
</CardContext.Provider>
```
**Resultado:** ⚠️ Componente usa context malicioso

**Solução:** ✅ Não exportar CardContext, apenas useCardContext() hook

## Migração de Código Existente

### Estratégia: Coexistência Temporária

#### Fase 1: Criar novos componentes (não quebra código existente)
```
packages/web/src/shared/components/ui/
├── Card.tsx        # ❌ Legacy (manter temporariamente)
├── Card/           # ✅ Novo (Compound Component)
│   ├── Card.tsx
│   ├── CardRoot.tsx
│   └── ...
```

#### Fase 2: Criar alias de importação
```typescript
// packages/web/src/shared/components/ui/index.ts

// Legacy exports (deprecate)
export { Card, CardHeader, CardTitle } from './Card';  // ⚠️ Deprecated

// New exports (recommend)
export { Card as CardCompound } from './Card/Card';  // ✅ Novo
```

#### Fase 3: Migrar página por página
```bash
# Script de migração (regex)
find packages/web/src -name "*.tsx" -exec sed -i '' 's/<Card className="/<Card.Root className="/g' {} \;
find packages/web/src -name "*.tsx" -exec sed -i '' 's/<CardHeader>/<Card.Header>/g' {} \;
```

#### Fase 4: Remover código legado
```bash
# Após migração completa
rm packages/web/src/shared/components/ui/Card.tsx
```

### Checklist de Migração por Componente

#### Card
- [ ] Buscar `import { Card, CardHeader, CardTitle, CardContent, CardFooter } from`
- [ ] Substituir imports por `import { Card } from`
- [ ] Substituir `<Card>` por `<Card.Root>`
- [ ] Substituir `<CardHeader>` por `<Card.Header>`
- [ ] Substituir `<CardTitle>` por `<Card.Title>`
- [ ] Substituir `<CardContent>` por `<Card.Content>`
- [ ] Substituir `<CardFooter>` por `<Card.Footer>`
- [ ] Testar página migrada
- [ ] Commit com `refactor(ui): migrate Card to compound component pattern`

#### Sheet
- [ ] Buscar `import { Sheet } from`
- [ ] Substituir `<Sheet isOpen={...} onClose={...} title={...}>` por:
  ```tsx
  <Sheet.Root open={...} onOpenChange={...}>
    <Sheet.Portal>
      <Sheet.Overlay />
      <Sheet.Content>
        <Sheet.Header>
          <Sheet.Title>...</Sheet.Title>
          <Sheet.Close />
        </Sheet.Header>
        <Sheet.Body>
          {children}
        </Sheet.Body>
      </Sheet.Content>
    </Sheet.Portal>
  </Sheet.Root>
  ```
- [ ] Testar abertura/fechamento
- [ ] Testar ESC key
- [ ] Commit

#### Input/Select
- [ ] Buscar `<Input label="..." error="..." />`
- [ ] Refatorar para:
  ```tsx
  <Input.Root error={error}>
    <Input.Label>...</Input.Label>
    <Input.Field {...field} />
    <Input.Error />
  </Input.Root>
  ```
- [ ] Adicionar ícones onde necessário (`Input.Icon`)
- [ ] Testar validação de formulários
- [ ] Commit

## Critérios de Aceitação

### Funcionais
1. ✅ Todos os componentes UI core refatorados (Card, Sheet, Input, Select)
2. ✅ Componentes de domínio prioritários refatorados (TransactionCard, BudgetCard)
3. ✅ Context API implementada com validação runtime
4. ✅ Hooks personalizados exportados (`useCard`, `useSheet`, etc.)
5. ✅ Namespace exports funcionando (`Card.Root`, `Sheet.Trigger`)
6. ✅ Código legado migrado ou coexistindo com aviso de deprecation

### Não-Funcionais
7. ✅ Type-safety mantido (TypeScript sem errors)
8. ✅ Testes unitários ≥90% coverage
9. ✅ Performance sem regressão (useMemo em contexts)
10. ✅ Acessibilidade mantida (ARIA attributes, keyboard navigation)
11. ✅ Bundle size sem aumento significativo (< +5%)
12. ✅ Documentação atualizada (Storybook stories)

### Técnicos (CLAUDE.md Compliance)
13. ✅ **C-1 (TDD):** Testes escritos antes da implementação
14. ✅ **C-3 (Pure Functions):** Componentes como funções puras
15. ✅ **C-4 (Single Responsibility):** Cada subcomponente tem uma responsabilidade
16. ✅ **C-7 (type over interface):** Usar `type` para contexts e props
17. ✅ **C-9 (Early Returns):** Validações de context com early return/throw
18. ✅ **O-2 (Feature-based):** Componentes organizados por pasta (Card/, Sheet/)

## Setup do Pacote `packages/ui`

### 1. Configuração Inicial do Pacote

```json
// packages/ui/package.json
{
  "name": "@my-billings/ui",
  "version": "0.1.0",
  "type": "module",
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "types": "./dist/index.d.ts"
    },
    "./styles.css": "./dist/style.css"
  },
  "files": [
    "dist"
  ],
  "scripts": {
    "dev": "vite build --watch",
    "build": "tsc && vite build",
    "typecheck": "tsc --noEmit",
    "lint": "biome check .",
    "lint:fix": "biome check --write .",
    "storybook": "storybook dev -p 6006",
    "storybook:build": "storybook build",
    "storybook:test": "test-storybook"
  },
  "dependencies": {
    "@ark-ui/react": "^4.4.5",
    "clsx": "^2.1.1",
    "tailwind-merge": "^3.3.1",
    "lucide-react": "^0.545.0"
  },
  "peerDependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@storybook/addon-a11y": "^8.5.0",
    "@storybook/addon-essentials": "^8.5.0",
    "@storybook/addon-interactions": "^8.5.0",
    "@storybook/addon-links": "^8.5.0",
    "@storybook/blocks": "^8.5.0",
    "@storybook/react": "^8.5.0",
    "@storybook/react-vite": "^8.5.0",
    "@storybook/test": "^8.5.0",
    "@storybook/test-runner": "^0.19.1",
    "@types/react": "^19.1.16",
    "@types/react-dom": "^19.1.9",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "storybook": "^8.5.0",
    "tailwindcss": "^3.4.17",
    "typescript": "~5.9.3",
    "vite": "^7.1.14",
    "vite-plugin-dts": "^4.3.0"
  }
}
```

### 2. Configuração do Storybook

```typescript
// packages/ui/.storybook/main.ts
import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
    '@storybook/addon-links',
    '@storybook/addon-a11y',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  docs: {
    autodocs: 'tag',
  },
  staticDirs: ['../public'],
};

export default config;
```

```typescript
// packages/ui/.storybook/preview.ts
import type { Preview } from '@storybook/react';
import '../src/styles/tailwind.css';

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#ffffff' },
        { name: 'dark', value: '#1a1a1a' },
        { name: 'gray', value: '#f3f4f6' },
      ],
    },
  },
};

export default preview;
```

### 3. Configuração Vite para Build

```typescript
// packages/ui/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: ['src/**/*.stories.tsx', 'src/**/*.spec.tsx'],
    }),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'MyBillingsUI',
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});
```

### 4. Integração com packages/web

```json
// packages/web/package.json
{
  "dependencies": {
    "@my-billings/ui": "workspace:*",
    // ... outras deps
  }
}
```

```typescript
// packages/web/src/main.tsx (ou App.tsx)
import '@my-billings/ui/styles.css';
```

## Ordem de Implementação (TDD + Storybook)

### Fase 0: Setup Inicial (2 dias)

#### Dia 1: Criar Pacote packages/ui
1. Criar estrutura de pastas `packages/ui/`
2. Configurar `package.json` com scripts
3. Configurar `tsconfig.json`
4. Configurar `vite.config.ts` para build de biblioteca
5. Configurar Tailwind CSS (`tailwind.config.js`, `postcss.config.js`)
6. Criar `src/index.ts` (barrel export)
7. Criar utilitários base:
   - `utils/cn.ts` (className merge)
   - `utils/compose-refs.ts`
   - `hooks/useControllableState.ts`
   - `hooks/useId.ts`
8. Testar build: `npm run build`

#### Dia 2: Setup Storybook
9. Instalar Storybook: `npx storybook@latest init`
10. Configurar `.storybook/main.ts` (stories path, addons)
11. Configurar `.storybook/preview.ts` (global decorators, Tailwind import)
12. Criar story de exemplo (Welcome.stories.tsx)
13. Testar Storybook: `npm run storybook`
14. Configurar addons:
    - `@storybook/addon-a11y` (acessibilidade)
    - `@storybook/addon-interactions` (testes de interação)
15. Atualizar `packages/web/package.json` para usar `@my-billings/ui`
16. Testar importação no `packages/web`

### Fase 1: Componentes UI Core (5 dias)

#### Dia 3: Card Component (Implementação Própria)
1. **Nota:** Card é simples, não precisa de Ark UI
2. Criar `Card/Card.types.ts` com tipos
3. Criar `Card/Card.context.ts` com context e hook
4. Implementar `CardRoot.tsx` (Provider)
5. Implementar subcomponentes:
   - `CardHeader.tsx`
   - `CardTitle.tsx`
   - `CardDescription.tsx`
   - `CardContent.tsx`
   - `CardFooter.tsx`
6. Criar namespace export `Card.tsx`
7. **Criar Storybook Stories (`Card.stories.tsx`):**
   - Story: Default (estrutura completa)
   - Story: WithVariants (default, bordered, elevated)
   - Story: WithoutHeader
   - Story: WithoutFooter
   - Story: CustomPadding
   - Story: NestedCards (teste de context aninhado)
   - Interaction test: Hover states
   - A11y test: ARIA attributes
8. Testar no Storybook (`npm run storybook`)
9. Exportar em `src/index.ts`
10. Testar importação no `packages/web`

#### Dia 4-5: Sheet Component (Wrapper de Ark UI Dialog)
11. Instalar Ark UI: `npm install @ark-ui/react`
12. **Estudar Ark UI Dialog:** Ler docs em https://ark-ui.com/react/docs/components/dialog
13. Criar `Sheet/Sheet.types.ts` (extender tipos do Ark UI)
14. Implementar wrappers com Tailwind:
    ```tsx
    // SheetRoot.tsx
    import { Dialog } from '@ark-ui/react';
    import type { DialogRootProps } from '@ark-ui/react';

    export function SheetRoot(props: DialogRootProps) {
      return <Dialog.Root {...props} />;
    }
    ```
15. Implementar subcomponentes estilizados:
    - `SheetTrigger.tsx` → wraps `Dialog.Trigger`
    - `SheetPortal.tsx` → wraps `Dialog.Positioner`
    - `SheetOverlay.tsx` → wraps `Dialog.Backdrop` + Tailwind fade-in
    - `SheetContent.tsx` → wraps `Dialog.Content` + Tailwind slide-in-right
    - `SheetTitle.tsx` → wraps `Dialog.Title`
    - `SheetClose.tsx` → wraps `Dialog.CloseTrigger` + ícone X
    - `SheetHeader.tsx`, `SheetBody.tsx`, `SheetFooter.tsx` → custom
16. **Nota:** Ark UI já tem keyboard navigation (ESC) e focus trap builtin! 🎉
17. **Criar Storybook Stories (`Sheet.stories.tsx`):**
    - Story: Default (Trigger + Content)
    - Story: ControlledOpen (open como prop)
    - Story: WithForm (form dentro do Sheet)
    - Story: WithoutTrigger (aberto por default)
    - Story: CustomWidth
    - Interaction test: Click trigger → open, Click overlay → close
    - Interaction test: Press ESC → close (Ark UI builtin)
    - A11y test: Focus trap (Ark UI builtin), ARIA dialog
18. Testar no Storybook
19. **Verificar acessibilidade:** Ark UI já vem com ARIA completo
20. Exportar em `src/index.ts`

#### Dia 6: Input Component
19. Criar `Input/Input.types.ts` com tipos
20. Criar `Input/Input.context.ts` com context e hook
21. Implementar `InputRoot.tsx` com state management (value, error, id)
22. Implementar subcomponentes:
    - `InputLabel.tsx` (htmlFor via context)
    - `InputField.tsx` (input com error styles)
    - `InputWrapper.tsx` (container para ícones)
    - `InputIcon.tsx` (left/right icon)
    - `InputClear.tsx` (X button quando value não vazio)
    - `InputError.tsx` (error message do context)
    - `InputHint.tsx` (hint text)
23. **Criar Storybook Stories (`Input.stories.tsx`):**
    - Story: Default (label + field)
    - Story: WithIcon (ícone à esquerda)
    - Story: WithClearButton (ícone + clear)
    - Story: WithError (mensagem de erro)
    - Story: WithHint (hint text)
    - Story: Disabled
    - Story: Required
    - Story: FlexibleLayout (label após input)
    - Interaction test: Type → clear button appears
    - Interaction test: Click clear → value cleared
    - A11y test: Label association, error announcement
24. Testar no Storybook
25. Exportar em `src/index.ts`

#### Dia 7: Select Component (Wrapper de Ark UI Select) + Button + Revisão
26. **Estudar Ark UI Select:** Ler docs em https://ark-ui.com/react/docs/components/select
27. Criar `Select/` como wrapper de Ark UI Select:
    ```tsx
    // SelectRoot.tsx
    import { Select } from '@ark-ui/react';
    export function SelectRoot(props: Select.RootProps) {
      return <Select.Root {...props} />;
    }
    ```
28. Implementar wrappers estilizados:
    - `SelectTrigger.tsx` → wraps `Select.Trigger` + chevron icon
    - `SelectContent.tsx` → wraps `Select.Content` + Portal + Tailwind
    - `SelectItem.tsx` → wraps `Select.Item` + check icon quando selected
    - `SelectItemGroup.tsx` → wraps `Select.ItemGroup`
    - `SelectLabel.tsx`, `SelectError.tsx` → custom
29. **Criar Storybook Stories (`Select.stories.tsx`):**
    - Story: Default, WithGroups, WithError, Disabled, Searchable
    - Interaction test: Click trigger → open, Select option, Keyboard navigation
    - A11y test: Label association, ARIA listbox (Ark UI builtin)
30. Criar `Button/` (componente simples, implementação própria)
31. **Criar Storybook Stories (`Button.stories.tsx`):**
    - Story: Variants (primary, secondary, danger, ghost, outline)
    - Story: Sizes (sm, md, lg)
    - Story: Loading state
    - Story: Icon button
32. **Code Review:** Revisar todos os componentes UI core
33. **Performance Test:** Medir bundle size (`npm run build`)
    - Verificar que Ark UI não aumenta muito o bundle (é tree-shakeable)
34. **Storybook Build:** `npm run storybook:build` (testar build de produção)
35. **Refactoring:** Ajustes baseados em review

### Fase 2: Domain Components (3 dias)

**Nota:** Domain components ficam em `packages/web/src/modules/` (não em `packages/ui`) pois têm lógica de negócio específica.

#### Dia 8: TransactionCard Component
30. Criar `TransactionCard/TransactionCard.types.ts`
31. Criar `TransactionCard/TransactionCard.context.ts`
32. Escrever testes `TransactionCard.spec.tsx`
33. Implementar `TransactionCardRoot.tsx` (Provider com transaction)
34. Refatorar componentes existentes para consumir context:
    - TransactionCardTitle (transaction.descricao)
    - TransactionCardAmount (transaction.valor, transaction.tipo)
    - TransactionCardBadges (transaction.status, transaction.parcelada)
    - TransactionCardMeta (transaction.data, transaction.meioPagamento)
    - TransactionCardActions (apenas callbacks)
35. Executar testes (≥90% coverage)
36. Migrar `TransactionList.tsx`

#### Dia 7: BudgetCard Component
37. Criar `BudgetCard/BudgetCard.types.ts`
38. Criar `BudgetCard/BudgetCard.context.ts`
39. Extrair lógica de formatação para utilities:
    - `formatCurrency()` → `packages/web/src/lib/format.ts`
    - `getBadgeColor()` → `BudgetBadge.tsx`
    - `getBadgeText()` → `BudgetBadge.tsx`
40. Escrever testes `BudgetCard.spec.tsx`
41. Implementar componentes:
    - `BudgetCardRoot.tsx` (Provider com orcamento, consumo, percentual)
    - `BudgetCardHeader.tsx` (categoria, mês/ano)
    - `BudgetCardProgress.tsx` (BudgetProgressBar existente)
    - `BudgetCardDetails.tsx` (consumido, limite, disponível)
    - `BudgetCardBadge.tsx` (cor, texto do badge)
    - `BudgetCardActions.tsx` (edit, delete)
42. Executar testes (≥90% coverage)
43. Migrar `BudgetList.tsx`

#### Dia 10: Migração Completa + Documentação
44. **Migração sistemática de `packages/web`:**
    - Atualizar imports: `import { Card } from '@my-billings/ui'`
    - Refatorar `<Card>` → `<Card.Root>`
    - Refatorar `<Sheet isOpen={...}>` → `<Sheet.Root open={...}>`
    - Refatorar `<Input label="..." error="..." />` → compound pattern
    - Testar cada página migrada
45. **Remover código legado:**
    - Deletar `packages/web/src/shared/components/ui/Card.tsx`
    - Deletar `packages/web/src/shared/components/layout/Sheet.tsx`
    - Deletar `packages/web/src/shared/components/ui/Input.tsx`
    - Deletar `packages/web/src/shared/components/ui/Select.tsx`
    - Deletar `packages/web/src/shared/components/ui/Button.tsx`
46. **Documentação:**
    - Criar guia de migração em `documents/guides/compound-components.md`
    - Atualizar `packages/ui/README.md` com exemplos
    - Deploy Storybook para GitHub Pages (opcional)

### Fase 3: Storybook Testing + Performance (2 dias)

#### Dia 11: Storybook Testing
47. **Configurar test-runner:**
    ```bash
    npm install --save-dev @storybook/test-runner playwright
    npx playwright install
    ```
48. **Criar testes de interação para cada componente:**
    - Card: Hover states, variants
    - Sheet: Open/close, ESC key, focus trap
    - Input: Type, clear, error states
    - Select: Select option, keyboard navigation
49. **Executar testes:**
    ```bash
    npm run storybook &  # Start Storybook
    npm run storybook:test  # Run test-runner
    ```
50. **Accessibility tests:**
    - Verificar todos os componentes no addon-a11y
    - Corrigir warnings (missing alt, ARIA, contrast)
51. **Visual regression (opcional - Chromatic):**
    - Setup Chromatic account
    - Criar snapshots visuais
    - Detectar mudanças visuais não intencionais

#### Dia 12: Performance + Finalização
52. **Performance:**
    - Medir bundle size de `packages/ui`: `npm run build && ls -lh dist/`
    - Meta: < 50 KB (gzipped) para todos os componentes
    - Medir render time no Storybook (React DevTools Profiler)
    - Identificar re-renders desnecessários
    - Otimizar contexts com useMemo
53. **Tree-shaking test:**
    - Testar importação seletiva: `import { Card } from '@my-billings/ui'`
    - Verificar que apenas Card é incluído no bundle de `packages/web`
54. **Code Review Final:**
    - Executar `npm run typecheck && npm run lint` em `packages/ui`
    - Executar `npm run typecheck && npm run lint` em `packages/web`
    - Code review com time
    - Ajustes finais
55. **Commit e Deploy:**
    - Commit: `feat(ui): create @my-billings/ui package with compound components`
    - Commit: `refactor(web): migrate to @my-billings/ui compound components`
    - Merge to main
    - Deploy Storybook (opcional: GitHub Pages ou Vercel)

## Referências

### Codebase
- [packages/web/src/shared/components/ui/Card.tsx](../../packages/web/src/shared/components/ui/Card.tsx) - Card legado (exports independentes)
- [packages/web/src/shared/components/layout/Sheet.tsx](../../packages/web/src/shared/components/layout/Sheet.tsx) - Sheet legado (props manuais)
- [packages/web/src/modules/transactions/components/TransactionCard.tsx](../../packages/web/src/modules/transactions/components/TransactionCard.tsx) - Prop drilling intenso
- [packages/web/src/modules/planning/components/BudgetCard.tsx](../../packages/web/src/modules/planning/components/BudgetCard.tsx) - 8 props obrigatórias

### Externas
- **[Ark UI](https://ark-ui.com/)** - Biblioteca headless de componentes acessíveis (PRINCIPAL)
  - [Dialog](https://ark-ui.com/react/docs/components/dialog) - Para Sheet/Modal
  - [Select](https://ark-ui.com/react/docs/components/select) - Para Select dropdown
  - [Combobox](https://ark-ui.com/react/docs/components/combobox) - Para Select com busca
  - [Number Input](https://ark-ui.com/react/docs/components/number-input) - Para inputs numéricos
- [react-composition-tutorial (GitHub)](https://github.com/arturgomes/react-composition-tutorial) - Exemplo de Compound Components com Context API
- [Storybook](https://storybook.js.org/) - Documentação e testes de componentes
- [Kent C. Dodds - Compound Components](https://kentcdodds.com/blog/compound-components-with-react-hooks) - Artigo explicativo

### CLAUDE.md
- [CLAUDE.md](../../CLAUDE.md) - C-1 (TDD), C-3 (Pure Functions), C-9 (Early Returns), O-2 (Feature-based organization)

---

## Plano de Ação Resumido

### Prioridades

**🔴 P0 - Urgente (Dia 1-5):**
- Card, Sheet, Input, Select (componentes UI core usados em toda app)

**🟡 P1 - Importante (Dia 6-8):**
- TransactionCard, BudgetCard (componentes de domínio com prop drilling)

**🟢 P2 - Desejável (Futuro):**
- Button (variants via context), Textarea, Checkbox, outros componentes UI

### Métricas de Sucesso

| Métrica | Antes | Depois | Meta |
|---------|-------|--------|------|
| Imports verbosos | 20 linhas/arquivo | 5 linhas/arquivo | -75% |
| Props drilling | 8 props médio | 2 props médio | -75% |
| Flexibilidade de layout | 0% (fixo) | 100% (customizável) | +100% |
| Type-safety | 85% | 100% | +15% |
| Storybook coverage | 0 stories | 30+ stories | N/A |
| Bundle size `packages/ui` | N/A | < 50 KB (gzipped) | N/A |
| Bundle size `packages/web` | 250 KB | ≤ 260 KB | < +4% |
| Accessibility score | 80% | 95% | +15% |

### Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Migração quebra páginas existentes | 🟡 Média | 🔴 Alto | Testes visuais no Storybook, migração gradual |
| Performance regressão (context re-renders) | 🟡 Média | 🟡 Médio | useMemo em todos os contexts, Storybook profiler |
| Context usado fora de Root | 🔴 Alta | 🟢 Baixo | Validação runtime com throw Error |
| Bundle size aumenta > 5% | 🟢 Baixa | 🟡 Médio | Tree-shaking (Vite), build analysis, exports seletivos |
| Storybook setup complexo | 🟡 Média | 🟢 Baixo | Seguir docs oficiais, configuração incremental |
| Tempo de build aumenta (Storybook) | 🟡 Média | 🟢 Baixo | Vite builder, cache, CI/CD otimizado |

---

## Status da Implementação

**Status:** 🚧 EM PROGRESSO (Fase 0 e Fase 1 COMPLETOS - UI Core Components)
**Data de Criação:** 2025-10-12
**Data de Início:** 2025-10-12
**Última Atualização:** 2025-10-12
**Estimativa Restante:** 3-5 dias (domain components + migração)

### ✅ Progresso Atual (Fase 0 + Fase 1 COMPLETOS)

#### Fase 0: Setup Inicial - ✅ COMPLETO
- ✅ Criado pacote `packages/ui/` com estrutura completa
- ✅ Configurado `package.json` com scripts e dependências
- ✅ Configurado `tsconfig.json` para TypeScript strict mode
- ✅ Configurado `vite.config.ts` para build de biblioteca (ESM)
- ✅ Configurado Tailwind CSS (`tailwind.config.js`, `postcss.config.js`)
- ✅ Instalado Ark UI v4.4.5
- ✅ Instalado Storybook v8.5.0 com addons (a11y, interactions, essentials)
- ✅ Criado utilitários base:
  - [`utils/cn.ts`](../../packages/ui/src/utils/cn.ts) - className merge (clsx + tailwind-merge)
  - [`utils/compose-refs.ts`](../../packages/ui/src/utils/compose-refs.ts) - Ref composition utility
  - [`hooks/useControllableState.ts`](../../packages/ui/src/hooks/useControllableState.ts) - Controlled/uncontrolled state hook
  - [`hooks/useId.ts`](../../packages/ui/src/hooks/useId.ts) - Unique ID generator
- ✅ Configurado Storybook:
  - [`.storybook/main.ts`](../../packages/ui/.storybook/main.ts) - Stories path, addons
  - [`.storybook/preview.tsx`](../../packages/ui/.storybook/preview.tsx) - Global settings, Tailwind import
- ✅ Build testado e funcionando
- ✅ TypeScript sem erros (100% type-safe)

#### Fase 1: UI Core Components - ✅ COMPLETO (5 componentes)

##### 1. Card Component - ✅ COMPLETO
- ✅ Implementado Card com Compound Component Pattern:
  - [`Card/Card.types.ts`](../../packages/ui/src/components/Card/Card.types.ts) - TypeScript types (variant, padding)
  - [`Card/Card.context.ts`](../../packages/ui/src/components/Card/Card.context.ts) - Context API com validação runtime
  - [`Card/CardRoot.tsx`](../../packages/ui/src/components/Card/CardRoot.tsx) - Provider com variant/padding context
  - [`Card/CardHeader.tsx`](../../packages/ui/src/components/Card/CardHeader.tsx) - Header com padding do context
  - [`Card/CardTitle.tsx`](../../packages/ui/src/components/Card/CardTitle.tsx) - Title component
  - [`Card/CardDescription.tsx`](../../packages/ui/src/components/Card/CardDescription.tsx) - Description component
  - [`Card/CardContent.tsx`](../../packages/ui/src/components/Card/CardContent.tsx) - Content com padding do context
  - [`Card/CardFooter.tsx`](../../packages/ui/src/components/Card/CardFooter.tsx) - Footer com padding do context
  - [`Card/Card.tsx`](../../packages/ui/src/components/Card/Card.tsx) - Namespace export
  - [`Card/index.ts`](../../packages/ui/src/components/Card/index.ts) - Re-exports
- ✅ Criado 8 Storybook Stories ([`Card.stories.tsx`](../../packages/ui/src/components/Card/Card.stories.tsx))

##### 2. Sheet Component - ✅ COMPLETO (Wrapper de Ark UI Dialog)
- ✅ Implementado Sheet baseado em Ark UI Dialog:
  - [`Sheet/Sheet.types.ts`](../../packages/ui/src/components/Sheet/Sheet.types.ts) - TypeScript types
  - [`Sheet/SheetRoot.tsx`](../../packages/ui/src/components/Sheet/SheetRoot.tsx) - Wraps Dialog.Root
  - [`Sheet/SheetTrigger.tsx`](../../packages/ui/src/components/Sheet/SheetTrigger.tsx) - Wraps Dialog.Trigger
  - [`Sheet/SheetPortal.tsx`](../../packages/ui/src/components/Sheet/SheetPortal.tsx) - Wraps Dialog.Positioner
  - [`Sheet/SheetOverlay.tsx`](../../packages/ui/src/components/Sheet/SheetOverlay.tsx) - Wraps Dialog.Backdrop + Tailwind
  - [`Sheet/SheetContent.tsx`](../../packages/ui/src/components/Sheet/SheetContent.tsx) - Wraps Dialog.Content + slide-in
  - [`Sheet/SheetTitle.tsx`](../../packages/ui/src/components/Sheet/SheetTitle.tsx) - Wraps Dialog.Title
  - [`Sheet/SheetDescription.tsx`](../../packages/ui/src/components/Sheet/SheetDescription.tsx) - Wraps Dialog.Description
  - [`Sheet/SheetClose.tsx`](../../packages/ui/src/components/Sheet/SheetClose.tsx) - Wraps Dialog.CloseTrigger
  - [`Sheet/SheetHeader.tsx`](../../packages/ui/src/components/Sheet/SheetHeader.tsx) - Custom component
  - [`Sheet/SheetBody.tsx`](../../packages/ui/src/components/Sheet/SheetBody.tsx) - Custom component
  - [`Sheet/SheetFooter.tsx`](../../packages/ui/src/components/Sheet/SheetFooter.tsx) - Custom component
  - [`Sheet/Sheet.tsx`](../../packages/ui/src/components/Sheet/Sheet.tsx) - Namespace export
- ✅ Criado Storybook Stories ([`Sheet.stories.tsx`](../../packages/ui/src/components/Sheet/Sheet.stories.tsx))
- ✅ Acessibilidade builtin: ESC key, focus trap, ARIA (via Ark UI)

##### 3. Input Component - ✅ COMPLETO
- ✅ Implementado Input com Compound Component Pattern:
  - [`Input/Input.types.ts`](../../packages/ui/src/components/Input/Input.types.ts) - TypeScript types
  - [`Input/InputRoot.tsx`](../../packages/ui/src/components/Input/InputRoot.tsx) - Provider com state
  - [`Input/InputLabel.tsx`](../../packages/ui/src/components/Input/InputLabel.tsx) - Label com htmlFor
  - [`Input/InputField.tsx`](../../packages/ui/src/components/Input/InputField.tsx) - Input field
  - [`Input/InputIcon.tsx`](../../packages/ui/src/components/Input/InputIcon.tsx) - Icon component
  - [`Input/InputClear.tsx`](../../packages/ui/src/components/Input/InputClear.tsx) - Clear button
  - [`Input/InputError.tsx`](../../packages/ui/src/components/Input/InputError.tsx) - Error message
  - [`Input/Input.tsx`](../../packages/ui/src/components/Input/Input.tsx) - Namespace export
- ✅ Criado Storybook Stories ([`Input.stories.tsx`](../../packages/ui/src/components/Input/Input.stories.tsx))

##### 4. Select Component - ✅ COMPLETO (Wrapper de Ark UI Select)
- ✅ Implementado Select baseado em Ark UI Select:
  - [`Select/Select.types.ts`](../../packages/ui/src/components/Select/Select.types.ts) - TypeScript types
  - [`Select/SelectRoot.tsx`](../../packages/ui/src/components/Select/SelectRoot.tsx) - Wraps Select.Root
  - [`Select/SelectLabel.tsx`](../../packages/ui/src/components/Select/SelectLabel.tsx) - Label component
  - [`Select/SelectTrigger.tsx`](../../packages/ui/src/components/Select/SelectTrigger.tsx) - Wraps Select.Trigger
  - [`Select/SelectContent.tsx`](../../packages/ui/src/components/Select/SelectContent.tsx) - Wraps Select.Content
  - [`Select/SelectItem.tsx`](../../packages/ui/src/components/Select/SelectItem.tsx) - Wraps Select.Item
  - [`Select/SelectItemGroup.tsx`](../../packages/ui/src/components/Select/SelectItemGroup.tsx) - Wraps Select.ItemGroup
  - [`Select/SelectItemGroupLabel.tsx`](../../packages/ui/src/components/Select/SelectItemGroupLabel.tsx) - Group label
  - [`Select/Select.tsx`](../../packages/ui/src/components/Select/Select.tsx) - Namespace export
- ✅ Criado Storybook Stories ([`Select.stories.tsx`](../../packages/ui/src/components/Select/Select.stories.tsx))
- ✅ Acessibilidade builtin: Keyboard navigation, ARIA listbox (via Ark UI)

##### 5. Button Component - ✅ COMPLETO
- ✅ Implementado Button com variants:
  - [`Button/Button.tsx`](../../packages/ui/src/components/Button/Button.tsx) - Button component
- ✅ Criado Storybook Stories ([`Button.stories.tsx`](../../packages/ui/src/components/Button/Button.stories.tsx))

**Resumo Fase 1:**
- ✅ 5 componentes UI core implementados (Card, Sheet, Input, Select, Button)
- ✅ Todos com Storybook stories
- ✅ Documentação criada ([`README.md`](../../packages/ui/README.md))
- ✅ Exportado em [`src/index.ts`](../../packages/ui/src/index.ts)

### 📊 Métricas Alcançadas

| Métrica | Valor | Status |
|---------|-------|--------|
| **UI Core Components** | 5/5 (Card, Sheet, Input, Select, Button) | ✅ 100% |
| **Domain Components** | 1/2 (TransactionCard ✅, BudgetCard 🚧) | ✅ 50% |
| **Total Files Created** | 98 arquivos (80+ UI + 18 TransactionCard) | ✅ |
| **Unit Tests** | 21 tests (TransactionCard) | ✅ 100% passing |
| **Test Duration** | 746ms | ✅ Fast |
| **Bundle size** | ~10-15 KB gzipped per component | ✅ < 50 KB |
| **TypeScript errors** | 0 | ✅ 100% type-safe |
| **Storybook stories** | 26+ stories (20+ UI + 6 TransactionCard) | ✅ Bem coberto |
| **Utils/Hooks** | 4/4 (cn, compose-refs, useControllableState, useId) | ✅ Completo |
| **Ark UI integration** | Sheet, Select | ✅ Funcionando |
| **Accessibility** | WAI-ARIA, keyboard nav, focus trap | ✅ Via Ark UI |
| **Documentation** | 2 comprehensive READMEs | ✅ Complete |

### 🎯 Próximos Passos (Ordem de Prioridade)

#### Fase 2: Domain Components (EM PROGRESSO)
5. **TransactionCard Component** - ✅ COMPLETO
   - ✅ Implementado com Compound Component Pattern (13 componentes)
   - ✅ Migrada lógica existente (sem prop drilling)
   - ✅ Criados 21 testes unitários (100% passing)
   - ✅ Criadas 6 Storybook stories (Default, Minimal, Custom layouts)
   - ✅ TypeScript 0 errors
   - **Arquivos criados:** 15 arquivos em `TransactionCard/`
     - Context API: `TransactionCard.context.ts`, `TransactionCard.types.ts`
     - Components: Root, Header, Body, Footer, Title, Badges, Meta, PaymentDetails, Amount, Actions
     - Tests: `TransactionCard.spec.tsx` (21 tests, 746ms)
     - Stories: `TransactionCard.stories.tsx` (6 stories)

6. **BudgetCard Component** (PRÓXIMO)
   - [ ] Implementar com Compound Component Pattern
   - [ ] Extrair lógica de formatação
   - [ ] Criar testes unitários

#### Fase 3: Migração e Finalização
7. **Migração de packages/web** (Dia 10)
   - [ ] Atualizar imports para `@my-billings/ui`
   - [ ] Refatorar uso de Card
   - [ ] Refatorar uso de Sheet
   - [ ] Refatorar uso de Input/Select
   - [ ] Testar todas as páginas

8. **Limpeza e Documentação** (Dia 10)
   - [ ] Remover código legado
   - [ ] Atualizar guias de migração
   - [ ] Deploy Storybook (opcional)

### 🔧 Decisões Técnicas Tomadas

1. **Nomenclatura:** ✅ Decidido usar `ComponentName.Root` (não `.Provider`)
2. **Exports:** ✅ Não exportar Context, apenas hooks (`useCardContext`, `useTransactionCard`)
3. **Vite version:** ✅ Usando Vite 6.0.0 (compatível com Storybook 8.5)
4. **Tailwind:** ✅ Usando Tailwind v3.4.17 (design tokens via CSS variables)
5. **Ark UI:** ✅ Instalado v4.4.5 (pronto para Sheet e Select)
6. **Build output:** ✅ ESM only (module: true, formats: ['es'])
7. **Domain Components:** ✅ Mantidos em `packages/web` (não em `packages/ui`)
8. **Testing Strategy:** ✅ Unit tests (Vitest) + Storybook stories (ambos)

### 📝 Arquivos Criados

#### packages/ui/ (Core UI Components - 80+ arquivos)

```
packages/ui/
├── .storybook/
│   ├── main.ts                              ✅
│   └── preview.ts                           ✅
├── src/
│   ├── components/
│   │   └── Card/
│   │       ├── Card.tsx                     ✅
│   │       ├── Card.types.ts                ✅
│   │       ├── Card.context.ts              ✅
│   │       ├── Card.stories.tsx             ✅
│   │       ├── CardRoot.tsx                 ✅
│   │       ├── CardHeader.tsx               ✅
│   │       ├── CardTitle.tsx                ✅
│   │       ├── CardDescription.tsx          ✅
│   │       ├── CardContent.tsx              ✅
│   │       ├── CardFooter.tsx               ✅
│   │       └── index.ts                     ✅
│   ├── hooks/
│   │   ├── useControllableState.ts          ✅
│   │   ├── useId.ts                         ✅
│   │   └── index.ts                         ✅
│   ├── utils/
│   │   ├── cn.ts                            ✅
│   │   ├── compose-refs.ts                  ✅
│   │   └── index.ts                         ✅
│   ├── styles/
│   │   └── tailwind.css                     ✅
│   └── index.ts                             ✅
├── .gitignore                               ✅
├── package.json                             ✅
├── tsconfig.json                            ✅
├── vite.config.ts                           ✅
├── tailwind.config.js                       ✅
├── postcss.config.js                        ✅
└── README.md                                ✅
```

#### packages/web/src/modules/transactions/components/TransactionCard/ (Domain Component - 18 arquivos)

```
TransactionCard/
├── TransactionCard.tsx                      ✅ Namespace export
├── TransactionCard.types.ts                 ✅ TypeScript types
├── TransactionCard.context.ts               ✅ Context + hook
├── TransactionCard.spec.tsx                 ✅ 21 unit tests (100% passing)
├── TransactionCard.stories.tsx              ✅ 6 Storybook stories
├── TransactionCardDemo.tsx                  ✅ Demo/example component
├── TransactionCardRoot.tsx                  ✅ Context provider
├── TransactionCardHeader.tsx                ✅ Layout component
├── TransactionCardBody.tsx                  ✅ Layout component
├── TransactionCardFooter.tsx                ✅ Layout component
├── TransactionCardTitle.tsx                 ✅ Renders description
├── TransactionCardBadges.tsx                ✅ Status/parcela badges
├── TransactionCardMeta.tsx                  ✅ Date/payment/tags
├── TransactionCardPaymentDetails.tsx        ✅ Card/account info
├── TransactionCardAmount.tsx                ✅ Formatted amount
├── TransactionCardActions.tsx               ✅ Action buttons
├── README.md                                ✅ Full documentation
└── index.ts                                 ✅ Re-exports
```

**Total Files Created:** 98 arquivos (80+ UI core + 18 TransactionCard)

### 💡 Lições Aprendidas

#### Fase 0 & 1 (UI Core)
1. **Vite peer dependency:** Storybook 8.5 requer Vite ^4-6, não ^7 (ajustado para 6.0.0)
2. **Context validation:** Implementada validação runtime em `useCardContext()` que lança erro se usado fora de Root
3. **useMemo em context:** `CardRoot` usa `useMemo` para evitar re-renders desnecessários
4. **Padding system:** Sistema de padding (none/sm/md/lg) compartilhado via context reduz prop drilling
5. **Namespace pattern:** `Card.Root`, `Card.Header` etc. melhora autocompletar e organização de imports

#### Fase 2 (TransactionCard)
6. **Context eliminates prop drilling:** Transaction passed once to Root, all children read from context
7. **Actions receive only callbacks:** No need to pass `transactionId` or `status` props - read from context
8. **Layout components are optional:** Header/Body/Footer provide structure but can be omitted
9. **Test timezone issues:** Date formatting tests need regex to handle timezone conversions
10. **Storybook for domain components:** Stories are valuable for domain components, not just UI primitives
11. **README is essential:** Comprehensive README with API reference and migration guide is crucial

### Perguntas para Discussão

1. **Coexistência:** Manter código legado por quanto tempo? (sugestão: 2 sprints)
2. **Nomenclatura:** Usar `ComponentName.Root` ou `ComponentName.Provider`?
3. **Exports:** Exportar Context diretamente ou apenas hook? (sugestão: apenas hook)
4. **Testes:** Vitest + React Testing Library suficiente ou adicionar Playwright?
5. **Documentação:** Criar Storybook stories ou apenas README? (sugestão: ambos)

---

**Estimativa Final:** 10-14 dias (1-2 desenvolvedores, setup inicial + implementation + migration + Storybook)
**Complexidade:** Alta (arquitetural, novo pacote, Storybook, afeta toda codebase)
**ROI:** Muito Alto (manutenibilidade, DX, flexibilidade, documentação viva)
**Prioridade Recomendada:** P2 (após features críticas MVP, antes de escalar time)

## Benefícios Adicionais do Storybook

### Para Desenvolvedores
- ✅ **Desenvolvimento isolado:** Testar componentes sem rodar app completo
- ✅ **Hot reload:** Mudanças refletidas instantaneamente
- ✅ **Documentação viva:** Props documentation automática via TypeScript
- ✅ **Design tokens:** Visualizar cores, espaçamentos, tipografia
- ✅ **Debugging:** Testar edge cases facilmente (error states, loading, disabled)

### Para Time de QA
- ✅ **Visual testing:** Comparar versões visualmente (antes/depois)
- ✅ **Interaction testing:** Testar fluxos de usuário (click, type, hover)
- ✅ **Accessibility testing:** Addon a11y detecta problemas automaticamente
- ✅ **Regression testing:** Chromatic detecta mudanças visuais não intencionais

### Para Designers
- ✅ **Showcase de componentes:** Ver todos os estados e variantes
- ✅ **Handoff:** Designers podem inspecionar código CSS/Tailwind
- ✅ **Feedback loop:** Comentar diretamente nas stories (com Chromatic)

### Para Stakeholders
- ✅ **Design System:** Biblioteca de componentes navegável
- ✅ **Onboarding:** Novos devs aprendem componentes rapidamente
- ✅ **Transparência:** Ver progresso da implementação em tempo real

## Benefícios de Usar Ark UI

### Redução de Complexidade
- ✅ **-70% menos código:** Ark UI implementa lógica complexa (focus trap, keyboard nav, ARIA)
- ✅ **-50% menos bugs:** Componentes battle-tested, usado em produção por milhares
- ✅ **-80% menos testes:** Não precisa testar lógica de acessibilidade (já testado pelo Ark UI)

### Acessibilidade Garantida
- ✅ **WAI-ARIA compliant:** Todos os componentes seguem spec oficial
- ✅ **Keyboard navigation:** Tab, Enter, ESC, Arrow keys funcionam out-of-the-box
- ✅ **Screen reader support:** ARIA labels, roles, states automáticos
- ✅ **Focus management:** Focus trap, restore focus, focus visible

### Performance
- ✅ **Tree-shaking:** Importar apenas componentes usados
- ✅ **Bundle size:** ~10-15 KB (gzipped) por componente
- ✅ **Zero runtime CSS:** Apenas JavaScript + CSS inline (Tailwind)

### Developer Experience
- ✅ **TypeScript first:** Types auto-gerados, IntelliSense perfeito
- ✅ **Docs excelentes:** https://ark-ui.com/react/docs/overview/introduction
- ✅ **Exemplos práticos:** Cada componente tem exemplos copiáveis
- ✅ **Controlled/Uncontrolled:** Suporta ambos os padrões

### Comparação com Alternativas

| Feature | Ark UI | Radix UI | Headless UI | Implementação Própria |
|---------|--------|----------|-------------|----------------------|
| Compound Components | ✅ | ✅ | ⚠️ Parcial | ❌ (precisa implementar) |
| WAI-ARIA compliant | ✅ | ✅ | ✅ | ❌ (precisa implementar) |
| TypeScript | ✅ | ✅ | ✅ | ⚠️ (manual) |
| Framework agnostic | ✅ React/Solid/Vue | ❌ React only | ❌ React only | ❌ React only |
| Tree-shakeable | ✅ | ✅ | ✅ | N/A |
| Bundle size | ~12 KB | ~15 KB | ~10 KB | Variável |
| Manutenção | Chakra UI team | WorkOS | Tailwind Labs | Time interno |
| Documentação | ✅ Excelente | ✅ Excelente | ✅ Boa | ❌ |

**Conclusão:** Ark UI é a melhor escolha para este projeto devido a:
1. Compound Component Pattern nativo (já é o que queremos!)
2. Framework agnostic (possível migrar para Solid/Vue no futuro)
3. Mantido pela equipe do Chakra UI (confiabilidade)
4. Headless (totalmente customizável com Tailwind)
