// src/features/home/useSlideTabs.ts
// Estado de las pestañas, separado en DOS niveles de urgencia:
//
//   · active  → URGENTE. Qué pestaña está resaltada. Cambia al instante al hacer clic,
//               así el indicador responde sin esperar a que cargue nada.
//   · shown   → DIFERIDO (startTransition). Qué contenido se muestra. Si la pestaña
//               nueva todavía se está descargando (lazy), React MANTIENE el contenido
//               anterior en pantalla en vez de vaciarlo, y solo cambia cuando la nueva
//               está lista. Resultado: cero parpadeos en conexiones normales.
//
// direction: hacia dónde "viajan" las tarjetas al entrar (derecha si vas a una pestaña
// posterior, izquierda si vas a una anterior). Es null hasta la primera interacción
// para que la carga inicial de la página no se anime dos veces.
import { useState, useTransition } from 'react';

export type SlideDirection = 'right' | 'left';

export function useSlideTabs(labels: string[]) {
  const [active, setActive] = useState(labels[0]);
  const [shown, setShown] = useState(labels[0]);
  const [direction, setDirection] = useState<SlideDirection | null>(null);
  const [isPending, startTransition] = useTransition();

  const select = (next: string) => {
    if (next === active) return;
    setDirection(labels.indexOf(next) > labels.indexOf(active) ? 'right' : 'left');
    setActive(next);
    startTransition(() => setShown(next));
  };

  return { active, shown, direction, isPending, select };
}
