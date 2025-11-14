# @my-billings/ui

A collection of reusable UI components built with the Compound Component Pattern using React, TypeScript, Tailwind CSS, and Ark UI.

## Features

- 🎨 **Compound Component Pattern**: Flexible, composable components with shared context
- 🔒 **Type-safe**: Full TypeScript support with strict types
- 🎯 **Headless UI**: Built on Ark UI for accessibility and keyboard navigation
- 💅 **Tailwind CSS**: Utility-first styling with customizable design tokens
- 📖 **Storybook**: Interactive documentation and visual testing
- ♿ **Accessible**: WAI-ARIA compliant components

## Installation

```bash
npm install @my-billings/ui
```

## Usage

### Card Component

The Card component follows the Compound Component Pattern, providing maximum flexibility for composition.

```tsx
import { Card } from '@my-billings/ui';

function Example() {
  return (
    <Card.Root variant="elevated" padding="md">
      <Card.Header>
        <Card.Title>Card Title</Card.Title>
        <Card.Description>Optional description</Card.Description>
      </Card.Header>
      <Card.Content>
        <p>Your content goes here</p>
      </Card.Content>
      <Card.Footer>
        <button>Action</button>
      </Card.Footer>
    </Card.Root>
  );
}
```

#### Card API

**Card.Root Props:**
- `variant?: 'default' | 'bordered' | 'elevated'` - Visual style (default: 'default')
- `padding?: 'none' | 'sm' | 'md' | 'lg'` - Padding size for sections (default: 'md')

**Subcomponents:**
- `Card.Header` - Header section with bottom border
- `Card.Title` - Title heading
- `Card.Description` - Description text
- `Card.Content` - Main content area
- `Card.Footer` - Footer section with top border and gray background

#### Benefits of Compound Component Pattern

✅ **No prop drilling**: State shared via context
✅ **Flexible composition**: Reorder or omit components as needed
✅ **Type-safe**: TypeScript infers types from context
✅ **Maintainable**: Single responsibility per component

## Development

### Scripts

```bash
# Development mode with watch
npm run dev

# Build the library
npm run build

# Type checking
npm run typecheck

# Linting
npm run lint
npm run lint:fix

# Storybook
npm run storybook
npm run storybook:build
npm run storybook:test
```

### Project Structure

```
src/
├── components/
│   └── Card/
│       ├── Card.tsx              # Namespace export
│       ├── CardRoot.tsx          # Provider component
│       ├── CardHeader.tsx        # Sub-component
│       ├── Card.types.ts         # TypeScript types
│       ├── Card.context.ts       # Context and hook
│       ├── Card.stories.tsx      # Storybook stories
│       └── index.ts              # Re-exports
├── hooks/
│   ├── useControllableState.ts
│   └── useId.ts
├── utils/
│   ├── cn.ts                     # className utility
│   └── compose-refs.ts           # Ref composition
└── styles/
    └── tailwind.css              # Tailwind config
```

## Contributing

This package follows the Compound Component Pattern as outlined in issue #015. When adding new components:

1. Create component folder in `src/components/`
2. Implement types, context, and subcomponents
3. Create namespace export
4. Add Storybook stories
5. Write unit tests
6. Update this README

## License

Private package for my-billings project.
