// src/components/ui/TabSkeleton.tsx
// =============================================================================
// SKELETONS DE CARGA — uno por pestaña, con la MISMA forma que el contenido real
// (mismas tarjetas, mismo grid, mismos radios). Así, cuando llega el contenido, nada
// salta de sitio y la transición se siente como "rellenar", no como "reemplazar".
//
// El brillo (shimmer) es un degradado que se desliza con transform: lo anima la GPU
// y no repinta nada. Los estilos están en style.css (.sk, .tab-skeleton).
//
// Props:
//   variant → qué pestaña imita.
//   delayed → aparece con un fade tras 150 ms (para usarlo como fallback de Suspense:
//             si la carga es instantánea ni siquiera llega a verse).
// =============================================================================
import Card from './Card';

export type SkeletonVariant = 'folders' | 'stack' | 'timeline' | 'education';

/** Bloque animado. El radio y el tamaño llegan por className (utilidades Tailwind). */
const Sk = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
  <div className={`sk rounded-md ${className}`} style={style} />
);

const CHIP_WIDTHS = [64, 88, 72, 96, 56, 80, 68];

function StackCard({ chips, full = false }: { chips: number; full?: boolean }) {
  return (
    <Card className={`p-6 ${full ? 'md:col-span-2' : ''}`}>
      <div className="flex items-center gap-2 mb-4">
        <Sk className="h-5 w-5 rounded-full" />
        <Sk className="h-4 w-40" />
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: chips }).map((_, i) => (
          <Sk key={i} className="h-7 rounded-full" style={{ width: CHIP_WIDTHS[i % CHIP_WIDTHS.length] }} />
        ))}
      </div>
    </Card>
  );
}

const VARIANTS: Record<SkeletonVariant, () => React.ReactElement> = {
  // Imita ProjectExplorer (tarjetas de categoría)
  folders: () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="flex items-start gap-4 p-5">
          <Sk className="h-14 w-14 shrink-0 rounded-xl" />
          <div className="flex-1 min-h-[80px] flex flex-col">
            <Sk className="h-5 w-3/4" />
            <Sk className="h-3 w-1/3 mt-2" />
            <Sk className="h-3 w-1/2 mt-auto" />
          </div>
        </Card>
      ))}
    </div>
  ),

  // Imita StackTab (grid de 2 columnas, la primera tarjeta ocupa todo el ancho)
  stack: () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <StackCard chips={7} full />
      <StackCard chips={5} />
      <StackCard chips={3} />
    </div>
  ),

  // Imita TrayectoriaTab (línea de tiempo: nodo + tarjeta con filas etiqueta │ texto)
  timeline: () => (
    <div className="relative space-y-6 pl-7 sm:pl-9">
      {[0, 1].map((i) => (
        <div key={i} className="relative">
          <Sk className="absolute -left-7 top-[22px] h-[15px] w-[15px] rounded-full sm:-left-9" />
          <Card className="p-4 sm:p-5">
            <Sk className="h-4 w-2/3" />
            <Sk className="mb-4 mt-2 h-3 w-1/2" />
            <div className="divide-y divide-brand-border/50">
              {[0, 1, 2].map((row) => (
                <div key={row} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10.5rem_1fr] sm:gap-x-4">
                  <Sk className="h-3.5 w-28" />
                  <div className="space-y-2">
                    <Sk className="h-3 w-full" />
                    <Sk className="h-3 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ))}
    </div>
  ),

  // Imita FormacionTab (tarjeta con icono, título, institución y etiqueta de fecha)
  education: () => (
    <div className="space-y-6">
      {[0, 1].map((i) => (
        <Card key={i} className="p-4 sm:p-5">
          <div className="flex gap-4">
            <Sk className="h-10 w-10 shrink-0 rounded-full" />
            <div className="flex-1">
              <Sk className="h-4 w-3/4" />
              <Sk className="mt-2 h-3 w-1/2" />
              <Sk className="mt-2 h-5 w-28 rounded-full sm:hidden" />
            </div>
            <Sk className="hidden h-5 w-28 rounded-full sm:block" />
          </div>
          {i === 0 && (
            <div className="mt-4 divide-y divide-brand-border/50 border-t border-brand-border/60 pt-4 sm:pl-14">
              {[0, 1, 2].map((row) => (
                <div key={row} className="grid gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr_auto]">
                  <Sk className="h-3 w-20" />
                  <Sk className="h-3.5 w-4/5" />
                  <Sk className="hidden h-3 w-16 sm:block" />
                </div>
              ))}
            </div>
          )}
        </Card>
      ))}
    </div>
  ),
};

interface TabSkeletonProps {
  variant?: SkeletonVariant;
  delayed?: boolean;
}

export default function TabSkeleton({ variant = 'stack', delayed = false }: TabSkeletonProps) {
  const Content = VARIANTS[variant];
  return (
    // role="status" anuncia "Cargando…" una sola vez a lectores de pantalla;
    // las formas decorativas se ocultan (aria-hidden) para no leerlas como contenido.
    <div role="status" className={`tab-skeleton ${delayed ? 'tab-skeleton--delayed' : ''}`}>
      <span className="sr-only">Cargando contenido…</span>
      <div aria-hidden="true">
        <Content />
      </div>
    </div>
  );
}
