# feat-029: Centered Modal Dialog Component

## Status
🚧 In Progress

## Overview
Create a reusable centered modal dialog component using Ark UI that can display transaction cards and other content. This modal will be an alternative to Sheet components for centered, focused content display.

## Product Specification

### Feature Details
- **Feature name**: Centered Modal Dialog with Transaction Card Display
- **One-line description**: A reusable centered modal dialog component that displays content using Ark UI Dialog primitives
- **Business value**: Provides a consistent, accessible way to display focused content in a modal context
- **Priority level**: P1

### User Stories

**Primary:**
- As a user, I want to view transaction details in a centered modal, so that I can focus on the information without distraction
- As a user, I want to close the modal by clicking outside it or pressing ESC, so that I have intuitive exit options
- As a user, I want to close the modal with a visible close button, so that I have an explicit action to dismiss it
- As a mobile user, I want the modal to be responsive and properly sized, so that I can view content comfortably

**Edge Cases:**
- As a user with keyboard navigation, I want to close the modal with ESC key, so that I have accessible controls
- As a user, I want focus to be trapped within the modal when open, so that keyboard navigation stays within the dialog
- As a user, I want focus to return to the triggering element when closed, so that I don't lose my place

### Acceptance Criteria

**Modal Behavior:**
- ✅ Given the modal is open, When I click outside the modal content, Then the modal closes
- ✅ Given the modal is open, When I press the ESC key, Then the modal closes
- ✅ Given the modal is open, When I click the close button, Then the modal closes
- ✅ Given the modal is open, When I tab through elements, Then focus stays within the modal
- ✅ Given the modal closes, When it's dismissed, Then focus returns to the triggering element

**Visual & Layout:**
- ✅ Given the modal is displayed, When rendered, Then it appears centered both horizontally and vertically
- ✅ Given the modal is displayed, When rendered, Then it has a backdrop/overlay that dims the background
- ✅ Given the modal is on mobile, When rendered, Then it adapts responsively with appropriate padding

**Performance:**
- ✅ Given the modal opens, When triggered, Then it opens within 200ms
- ✅ Given the modal closes, When dismissed, Then it closes within 200ms with smooth animation

## Technical Implementation

### Architecture

**Component Structure:**
```
packages/ui/src/components/Dialog/
├── Dialog.tsx                  # Namespace export
├── Dialog.types.ts            # TypeScript types
├── DialogRoot.tsx             # Ark UI Dialog.Root wrapper
├── DialogTrigger.tsx          # Ark UI Dialog.Trigger wrapper
├── DialogBackdrop.tsx         # Styled backdrop overlay
├── DialogPositioner.tsx       # Centers content
├── DialogContent.tsx          # Card-like content container
├── DialogCloseTrigger.tsx     # X button close trigger
├── DialogTitle.tsx            # Accessible title
├── DialogDescription.tsx      # Accessible description
├── Dialog.spec.tsx            # Unit tests
└── Dialog.stories.tsx         # Storybook stories
```

### Component API

**DialogRoot Props:**
```typescript
{
  children: ReactNode;
  open?: boolean;                    // Controlled state
  defaultOpen?: boolean;             // Uncontrolled default
  onOpenChange?: (details: { open: boolean }) => void;
  closeOnEscape?: boolean;           // Default: true
  closeOnInteractOutside?: boolean;  // Default: true
  modal?: boolean;                   // Default: true
}
```

**Styling Strategy:**

**Backdrop:**
- `fixed inset-0 bg-black/50 backdrop-blur-sm z-50`
- Fade in/out animations

**Positioner:**
- `fixed inset-0 flex items-center justify-center z-50 p-4`
- Centers content

**Content:**
- `bg-white rounded-lg shadow-xl max-w-xl w-full max-h-[90vh] overflow-auto p-6`
- Zoom in/out animations
- Responsive max-width

**Close Button:**
- `absolute top-4 right-4`
- Focus ring on keyboard navigation
- X icon from lucide-react

### Usage Example

```tsx
import { Dialog, TransactionCard } from '@my-billings/ui';

function TransactionDetailModal({ transaction }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger>View Details</Dialog.Trigger>

      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger />

          <TransactionCard.Root transaction={transaction}>
            <TransactionCard.Header>
              <TransactionCard.Title />
              <TransactionCard.Badges />
            </TransactionCard.Header>

            <TransactionCard.Body>
              <TransactionCard.Meta />
              <TransactionCard.Amount />
            </TransactionCard.Body>

            <TransactionCard.Footer>
              <TransactionCard.Actions />
            </TransactionCard.Footer>
          </TransactionCard.Root>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
```

### Dependencies

**Existing (No new dependencies required):**
- ✅ `@ark-ui/react@^4.4.5` - Dialog primitives
- ✅ `lucide-react@^0.545.0` - X icon
- ✅ `clsx`, `tailwind-merge` - Styling utilities

### Testing Strategy

**Unit Tests:**
1. Basic rendering
2. Open/close behavior (controlled and uncontrolled)
3. ESC key closes modal
4. Backdrop click closes modal
5. Close button works
6. Focus trap active when open
7. Focus restoration on close

**Storybook Stories:**
1. Basic Dialog - Simple content
2. With Transaction Card - Full composition
3. Controlled - External state management
4. No Close Button - ESC/backdrop only
5. Long Content - Scrollable behavior
6. Mobile - Responsive layout

### Accessibility (WCAG 2.1 Level A)

- ✅ Focus trap when modal open
- ✅ ESC key support
- ✅ Focus restoration on close
- ✅ `role="dialog"` and `aria-modal="true"`
- ✅ `aria-labelledby` and `aria-describedby`
- ✅ Close button accessible label
- ✅ Keyboard navigable

## Test Scenarios

### High Priority (Happy Path + Edge Cases)

**HP-1: Basic Open/Close**
- User clicks trigger → modal opens centered
- User clicks close button → modal closes
- Focus returns to trigger

**HP-2: ESC Key**
- Modal open → user presses ESC → modal closes

**HP-3: Backdrop Click**
- Modal open → user clicks backdrop → modal closes

**EC-1: Keyboard Navigation (Tab Cycle)**
- Modal open → user tabs → focus cycles within modal only

**EC-2: Focus Restoration**
- Modal closes → focus returns to original trigger

**EC-3: Mobile Viewport**
- Mobile device → modal renders at ~90% width, centered

### Medium Priority (Accessibility + Error Handling)

**A11Y-1: Screen Reader**
- Screen reader announces modal title and role

**A11Y-2: Close Button Label**
- Close button has accessible "Close dialog" label

**A11Y-3: Focus Visible**
- Tab navigation shows clear focus indicators

### Performance

**PERF-1: Animation Speed**
- Open/close animations complete in <200ms at 60fps

## Migration from Sheet

```tsx
// Before (Sheet - side panel)
<Sheet.Root>
  <Sheet.Trigger>Open</Sheet.Trigger>
  <Sheet.Content>
    <TransactionCard.Root transaction={tx}>
      {/* content */}
    </TransactionCard.Root>
  </Sheet.Content>
</Sheet.Root>

// After (Dialog - centered modal)
<Dialog.Root>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Backdrop />
  <Dialog.Positioner>
    <Dialog.Content>
      <Dialog.CloseTrigger />
      <TransactionCard.Root transaction={tx}>
        {/* content */}
      </TransactionCard.Root>
    </Dialog.Content>
  </Dialog.Positioner>
</Dialog.Root>
```

## Out of Scope

- Multiple modal stacking
- Form submission within modal (future iteration)
- Modal size variants (small/medium/large)
- Custom animation configurations
- Non-transaction content types (future: generic content support)
- Drawer/Sheet variants

## Implementation Checklist

- [ ] Create Dialog.types.ts
- [ ] Create DialogRoot.tsx
- [ ] Create DialogTrigger.tsx
- [ ] Create DialogBackdrop.tsx
- [ ] Create DialogPositioner.tsx
- [ ] Create DialogContent.tsx
- [ ] Create DialogCloseTrigger.tsx
- [ ] Create DialogTitle.tsx
- [ ] Create DialogDescription.tsx
- [ ] Create Dialog.tsx namespace export
- [ ] Update packages/ui/src/index.ts
- [ ] Create Dialog.spec.tsx unit tests
- [ ] Create Dialog.stories.tsx
- [ ] Run tests (all pass)
- [ ] Run typecheck (no errors)
- [ ] Run lint (no errors)

## Related Files

- `packages/ui/src/components/TransactionCard/TransactionCard.tsx` - Will be used inside Dialog
- `packages/ui/src/components/Card/Card.tsx` - Styling reference
- `packages/ui/src/components/Sheet/Sheet.tsx` - Alternative pattern

## References

- Ark UI Dialog Documentation: https://ark-ui.com/react/docs/components/dialog
- WCAG 2.1 Modal Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
