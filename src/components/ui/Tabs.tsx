// src/components/ui/Tabs.tsx
// =============================================================================
// BARRA DE PESTAÑAS con indicador azul DESLIZANTE.
//
// - Un único indicador que se desplaza (transform) y se ensancha hasta la pestaña
//   activa, en vez de aparecer/desaparecer en cada botón.
// - Accesible: roles tablist/tab, aria-selected, flechas ← → Inicio/Fin y foco visible.
// - En móvil, la pestaña activa se centra sola dentro de la barra con scroll.
// - Si `busy` es true (la pestaña nueva aún carga) el indicador "respira".
//
// DÓNDE CAMBIAR: colores/curva del indicador en style.css (.tab-indicator).
// =============================================================================
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

interface TabsProps {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
  onHover?: (tab: string) => void;
  /** Prefijo para los ids de cada pestaña: `${idPrefix}-0`, `${idPrefix}-1`… */
  idPrefix?: string;
  /** id del panel que controla la barra (aria-controls). */
  panelId?: string;
  /** La pestaña nueva todavía está cargando. */
  busy?: boolean;
}

export default function Tabs({
  tabs,
  active,
  onChange,
  onHover,
  idPrefix = 'tab',
  panelId,
  busy = false,
}: TabsProps) {
  const navRef = useRef<HTMLElement>(null);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);
  // La transición se activa DESPUÉS del primer pintado para que el indicador
  // aparezca ya colocado en vez de "volar" desde la esquina.
  const [ready, setReady] = useState(false);

  const measure = useCallback(() => {
    const btn = navRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (btn) setBar({ x: btn.offsetLeft, w: btn.offsetWidth });
  }, []);

  // Mide antes de pintar (sin parpadeo) cada vez que cambia la pestaña activa.
  useLayoutEffect(() => {
    measure();
  }, [active, tabs, measure]);

  // Re-mide si cambia el ancho de la barra (rotar el móvil, redimensionar) o cuando
  // termina de cargar la fuente Inter (cambia el ancho de los textos).
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    document.fonts?.ready.then(measure);
    const frame = requestAnimationFrame(() => setReady(true));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [measure]);

  // En pantallas estrechas la barra hace scroll: centra la pestaña activa.
  useEffect(() => {
    const nav = navRef.current;
    const btn = nav?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!nav || !btn || nav.scrollWidth <= nav.clientWidth) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    nav.scrollTo({
      left: btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2,
      behavior: reduce ? 'auto' : 'smooth',
    });
  }, [active]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    const target =
      event.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : null;
    if (target === null) return;
    event.preventDefault();
    onChange(tabs[target]);
    navRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus();
  };

  return (
    <nav
      ref={navRef}
      role="tablist"
      aria-label="Secciones del perfil"
      className="relative flex gap-6 border-b border-brand-border mb-8 overflow-x-auto scrollbar-hide w-full"
    >
      {tabs.map((tab, index) => {
        const selected = tab === active;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`${idPrefix}-${index}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onMouseEnter={() => onHover?.(tab)}
            onFocus={() => onHover?.(tab)}
            onTouchStart={() => onHover?.(tab)}
            onClick={() => onChange(tab)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`pb-4 text-[13px] font-medium transition-colors duration-200 relative whitespace-nowrap cursor-pointer shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent ${
              selected ? 'text-brand-text' : 'text-brand-muted hover:text-brand-text'
            }`}
          >
            {tab}
          </button>
        );
      })}

      {bar && (
        <span
          aria-hidden="true"
          data-busy={busy || undefined}
          className={`tab-indicator ${ready ? 'tab-indicator--animated' : ''}`}
          style={{ width: bar.w, transform: `translateX(${bar.x}px)` }}
        />
      )}
    </nav>
  );
}
