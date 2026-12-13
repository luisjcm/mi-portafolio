// src/features/home/tabs/TrayectoriaTab.tsx
// Pestaña "Trayectoria" (línea de tiempo). Datos en content/trayectoria.json.
// El puesto con "active": true se resalta: nodo azul con pulso, borde azul y etiqueta "Actual".
// Cada línea de "description" con formato "Etiqueta: texto" se muestra en dos columnas.
import trayectoriaData from '../../../content/trayectoria.json';
import Card from '../../../components/ui/Card';
import DetailRows from '../../../components/ui/DetailRows';

export default function TrayectoriaTab() {
  return (
    // La línea vertical es el ::before: degradado azul arriba (presente) → gris (pasado).
    <ol
      className={
        'relative space-y-6 pl-7 sm:pl-9 ' +
        "before:absolute before:left-[7px] before:top-6 before:bottom-6 before:w-px " +
        'before:bg-[linear-gradient(to_bottom,rgb(59_130_246/0.7),var(--color-brand-border)_30%,transparent)]'
      }
    >
      {trayectoriaData.map((item) => (
        <li key={item.id} className="relative">
          {/* Nodo del timeline: relleno azul con pulso si es el puesto actual; aro visible si no */}
          <span
            aria-hidden="true"
            className={`absolute -left-7 top-[22px] size-[15px] rounded-full sm:-left-9 ${
              item.active
                ? 'bg-brand-accent shadow-[0_0_0_4px_rgb(59_130_246/0.18)]'
                : 'border-2 border-brand-border-strong bg-brand-bg'
            }`}
          >
            {item.active && (
              <span className="absolute inset-0 rounded-full bg-brand-accent/50 motion-safe:animate-ping" />
            )}
          </span>

          <Card className={`p-4 sm:p-5 ${item.active ? 'ring-1 ring-inset ring-brand-accent/20' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="min-w-0 text-[15px] font-bold leading-snug text-brand-text">{item.role}</h3>
              {item.active && (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand-accent/30 bg-brand-accent/10 px-2 py-0.5 text-[11px] font-medium text-brand-accent">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-accent" />
                  Actual
                </span>
              )}
            </div>

            {/* Móvil: empresa y periodo apilados (sin "·" que pueda quedar huérfano al final de línea) */}
            <p className="mb-4 mt-1 flex flex-col gap-0.5 text-[12px] font-medium text-brand-muted sm:flex-row sm:items-center sm:gap-x-2">
              <span className={item.active ? 'text-brand-accent' : ''}>{item.company}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>{item.period}</span>
            </p>

            <DetailRows items={item.description} variant="achievements" />
          </Card>
        </li>
      ))}
    </ol>
  );
}
