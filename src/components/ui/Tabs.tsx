// src/components/ui/Tabs.tsx
// =============================================================================
// BARRA DE PESTAÑAS responsive, con indicador DESLIZANTE.
//
//  · MÓVIL (< 640 px): control segmentado de 4 columnas iguales. Icono arriba, etiqueta
//    corta debajo y una pastilla azul que se desliza hasta la pestaña activa.
//    Las 4 caben siempre: no hay scroll horizontal.
//  · ESCRITORIO (≥ 640 px): línea de pestañas clásica con icono a la izquierda de la
//    etiqueta completa y subrayado azul deslizante.
//
// Es el MISMO DOM en ambos casos: solo cambian clases Tailwind (sm:) y el estilo del
// indicador (style.css → .tab-indicator).
//
// Accesible: roles tablist/tab, aria-selected, flechas ← → Inicio/Fin y foco visible.
// Si `busy` es true (la pestaña nueva aún carga) el indicador "respira".
// =============================================================================
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentType, KeyboardEvent } from 'react';

export interface TabItem {
  label: string;
  /** Etiqueta corta que se usa en móvil. Si falta se usa `label`. */
  shortLabel?: string;
  Icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

interface TabsProps {
  tabs: TabItem[];
  /** `label` de la pestaña activa. */
  active: string;
  onChange: (label: string) => void;
  onHover?: (label: string) => void;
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

  // Re-mide si cambia el ancho de la barra (rotar el móvil, cruzar el breakpoint de
  // 640 px, redimensionar) o cuando termina de cargar la fuente (cambia el texto).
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

  // Red de seguridad: si por una pantalla muy estrecha la barra llegara a hacer
  // scroll, centra la pestaña activa.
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
    onChange(tabs[target].label);
    navRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus();
  };

  return (
    <nav
      ref={navRef}
      role="tablist"
      aria-label="Secciones del perfil"
      className={
        // móvil: caja segmentada de 4 columnas
        'relative grid grid-cols-4 w-full mb-6 p-1 overflow-x-auto scrollbar-hide ' +
        'rounded-2xl border border-brand-border bg-brand-surface/60 ' +
        // escritorio: línea inferior clásica
        'sm:flex sm:gap-6 sm:mb-8 sm:p-0 sm:rounded-none sm:border-x-0 sm:border-t-0 sm:bg-transparent'
      }
    >
      {/* Va ANTES de los botones para quedar debajo del texto (los botones son relative). */}
      {bar && (
        <span
          aria-hidden="true"
          data-busy={busy || undefined}
          className={`tab-indicator ${ready ? 'tab-indicator--animated' : ''}`}
          style={{ width: bar.w, transform: `translateX(${bar.x}px)` }}
        />
      )}

      {tabs.map(({ label, shortLabel, Icon }, index) => {
        const selected = label === active;
        return (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${idPrefix}-${index}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onMouseEnter={() => onHover?.(label)}
            onFocus={() => onHover?.(label)}
            onTouchStart={() => onHover?.(label)}
            onClick={() => onChange(label)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={
              // móvil: icono arriba / etiqueta debajo, zona táctil ≥ 56 px
              'relative flex min-w-0 flex-col items-center gap-1.5 px-0 py-2.5 text-[11px] font-medium ' +
              'rounded-xl cursor-pointer select-none transition-colors duration-200 ' +
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-accent ' +
              // escritorio: icono a la izquierda, subrayado abajo
              'sm:shrink-0 sm:flex-row sm:gap-2 sm:pt-0 sm:pb-4 sm:text-[13px] sm:whitespace-nowrap ' +
              'sm:rounded-sm sm:focus-visible:outline-offset-4 ' +
              (selected ? 'text-brand-text' : 'text-brand-muted hover:text-brand-text')
            }
          >
            {Icon && <Icon aria-hidden className="size-5 shrink-0 sm:size-[15px]" />}
            <span className="sm:hidden">{shortLabel ?? label}</span>
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
