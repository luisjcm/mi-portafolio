// src/features/home/tabs/FormacionTab.tsx
// Pestaña "Formación". Datos en content/formacion.json.
// - "featured": true  → icono resaltado en azul.
// - "description" como ARREGLO → se trata como lista de certificaciones (icono de
//   medalla + filas "Organización │ Curso │ Fecha"). Vacío o ausente → tarjeta compacta.
import { Award, GraduationCap } from 'lucide-react';
import formacionData from '../../../content/formacion.json';
import Card from '../../../components/ui/Card';
import DetailRows from '../../../components/ui/DetailRows';

export default function FormacionTab() {
  return (
    <ul role="list" className="space-y-6">
      {formacionData.map((item) => {
        const hasList = Array.isArray(item.description) && item.description.length > 0;
        const Icon = hasList ? Award : GraduationCap;

        return (
          <li key={item.id}>
            <Card className="p-4 sm:p-5">
              <div className="flex gap-4">
                <div
                  className={`flex size-10 shrink-0 items-center justify-center rounded-full border ${
                    item.featured
                      ? 'border-brand-accent/30 bg-brand-accent/10 text-brand-accent'
                      : 'border-brand-border bg-brand-surface-subtle text-brand-muted'
                  }`}
                >
                  <Icon aria-hidden className="size-[18px]" />
                </div>

                {/* Móvil: título, institución y fecha apilados. Escritorio: fecha a la derecha. */}
                <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[1fr_auto] sm:gap-x-4">
                  <h3 className="text-[15px] font-bold leading-snug text-brand-text">{item.title}</h3>
                  <p className="mt-1 text-[12px] font-medium text-brand-muted sm:col-start-1">
                    {item.institution}
                  </p>
                  {item.date && (
                    <span className="mt-2 inline-flex w-fit whitespace-nowrap rounded-full border border-brand-border bg-brand-surface-subtle px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-brand-muted sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:self-start">
                      {item.date}
                    </span>
                  )}
                </div>
              </div>

              {typeof item.description === 'string' && item.description.trim() !== '' && (
                <p className="mt-3 text-[13px] leading-relaxed text-brand-muted sm:pl-14">{item.description}</p>
              )}

              {hasList && (
                <div className="mt-4 border-t border-brand-border/60 pt-4 sm:pl-14">
                  <DetailRows items={item.description} variant="certificates" />
                </div>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
