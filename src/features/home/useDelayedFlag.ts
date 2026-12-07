// src/features/home/useDelayedFlag.ts
// Devuelve true solo si `value` lleva más de `delayMs` encendido de forma continua.
// Sirve para que el skeleton NO aparezca en cargas rápidas (<160 ms): un skeleton que
// parpadea medio segundo se siente peor que no tener skeleton.
import { useEffect, useState } from 'react';

export function useDelayedFlag(value: boolean, delayMs: number): boolean {
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    if (!value) return;
    const id = setTimeout(() => setElapsed(true), delayMs);
    return () => {
      clearTimeout(id);
      setElapsed(false);
    };
  }, [value, delayMs]);

  // `value &&` hace que se apague en el mismo render en que termina la carga.
  return value && elapsed;
}
