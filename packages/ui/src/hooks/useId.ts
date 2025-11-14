import { useId as useReactId } from 'react';

let count = 0;

export function useId(idProp?: string): string {
  const reactId = useReactId();

  if (idProp) {
    return idProp;
  }

  return reactId ?? `ui-${++count}`;
}
