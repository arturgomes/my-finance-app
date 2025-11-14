import type { MutableRefObject, RefCallback } from 'react';

type PossibleRef<T> = RefCallback<T> | MutableRefObject<T> | null;

export function composeRefs<T>(...refs: PossibleRef<T>[]) {
  return (node: T) => {
    for (const ref of refs) {
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref != null) {
        ref.current = node;
      }
    }
  };
}
