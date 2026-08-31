# @defai/element-react

React hooks for building DEFAI elements.

## Installation

```bash
npm install @defai/element-react @defai/element-sdk react react-dom
```

## Quick start

```tsx
import { useEffect } from 'react';
import {
  useElementEvents,
  useElementSize,
  useElementState,
  useElementTheme,
} from '@defai/element-react';

export function Counter() {
  const [state, updateState] = useElementState({ count: 0 });
  const { emit, on } = useElementEvents();
  const { width, height } = useElementSize();
  const theme = useElementTheme();
  const isCompact = width < 400;

  useEffect(() => on('reset', () => updateState({ count: 0 })), [on, updateState]);

  return (
    <section data-theme={theme} data-compact={isCompact}>
      <p>{width} × {height}</p>
      <button
        onClick={() => {
          const count = state.count + 1;
          updateState({ count });
          emit('countChanged', count);
        }}
      >
        Count: {state.count}
      </button>
    </section>
  );
}
```

The package currently exports hooks only. Pass an `ElementContext` or `ElementAPI` to your
React tree from the element's `onMount` integration when your components need SDK access.

## API

### `useElementState<T>(initialState)`

Stores an object and returns a stable function that shallow-merges partial updates.

```tsx
const [state, updateState] = useElementState({ count: 0, label: 'Ready' });
updateState({ count: state.count + 1 });
```

### `useElementEvents()`

Creates a component-local event bus. `on` returns an unsubscribe function.

```tsx
const { emit, on } = useElementEvents();

useEffect(() => on('refresh', reload), [on]);
emit('refresh', { force: true });
```

Each hook call owns its own handlers; it is not a cross-component or SDK event channel.

### `useElementSize()`

Returns the current `{ width, height }` of the element with the `element-root` ID. It starts at
`400 × 600` and remeasures when the window emits a resize event.

```tsx
const { width, height } = useElementSize();
const isCompact = width < 400;
```

### `useElementTheme()`

Returns `"light"` or `"dark"` and tracks changes to the system color-scheme preference.

```tsx
const theme = useElementTheme();
```

## Type exports

The package also re-exports `ElementContext`, `ElementState`, `ElementAPI`, `ElementMetadata`,
and `ElementPermissions` from `@defai/element-sdk` for TypeScript consumers.

## License

MIT
