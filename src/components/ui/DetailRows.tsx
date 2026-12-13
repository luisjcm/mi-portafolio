// src/components/ui/DetailRows.tsx
// =============================================================================
// FILAS DE DETALLE. Reemplaza a BulletList: en vez de viñetas, cada línea del JSON
// ("Etiqueta: texto") se reparte en columnas con jerarquía tipográfica y se separa
// de la siguiente con una línea fina.
//
//  variant="achievements" (Trayectoria)   Etiqueta en blanco │ descripción atenuada
//  variant="certificates" (Formación)     Organización       │ Curso en blanco │ Fecha
//
// En móvil las columnas se apilan (etiqueta arriba, texto debajo).
// Si una línea no tiene "Etiqueta:", el texto ocupa todo el ancho.
// DÓNDE CAMBIAR: los anchos de columna (sm:grid-cols-[...]) y los tamaños de texto.
// =============================================================================
import { parseDetail } from '../../lib/parseDetail';

type Variant = 'achievements' | 'certificates';

interface DetailRowsProps {
  items: string | string[];
  variant?: Variant;
}

export default function DetailRows({ items, variant = 'achievements' }: DetailRowsProps) {
  // Si los datos traen un texto simple en vez de un arreglo, se muestra como párrafo
  if (!Array.isArray(items)) {
    return <p className="text-brand-muted text-[13px] leading-relaxed">{items}</p>;
  }

  if (variant === 'certificates') {
    return (
      <ul role="list" className="divide-y divide-brand-border/50">
        {items.map((raw, index) => {
          const { label, text, date } = parseDetail(raw, { extractDate: true });
          return (
            <li
              key={index}
              className="grid gap-x-4 gap-y-0.5 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr_auto] sm:items-baseline"
            >
              {label && (
                <span className="text-[12px] font-medium text-brand-muted">
                  {label}
                  {/* En móvil la fecha va junto a la organización; en escritorio, a la derecha */}
                  {date && <span className="sm:hidden"> · {date}</span>}
                </span>
              )}
              <span
                className={`text-[13px] font-medium leading-snug text-brand-text ${label ? '' : 'sm:col-span-2'}`}
              >
                {text.replace(/\.$/, '')}
              </span>
              {date && (
                <span className="hidden whitespace-nowrap text-[12px] tabular-nums text-brand-muted sm:block">
                  {date}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <dl className="divide-y divide-brand-border/50">
      {items.map((raw, index) => {
        const { label, text } = parseDetail(raw);
        return (
          <div
            key={index}
            className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10.5rem_1fr] sm:gap-x-4"
          >
            {label && <dt className="text-[13px] font-semibold leading-snug text-brand-text">{label}</dt>}
            <dd className={`text-[13px] leading-relaxed text-brand-muted ${label ? '' : 'sm:col-span-2'}`}>
              {text}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
