// src/pages/ProjectDetailV2.tsx
// =============================================================================
// REDISEÑO DE LA PÁGINA DE DETALLE DE PROYECTO
//
// PROBLEMA ORIGINAL: el layout era 2 columnas 50/50 (imagen | texto). Con poco
// texto se veía bien, pero con mucho texto la columna derecha crecía y la
// izquierda se quedaba con un hueco enorme debajo de la imagen.
//
// SOLUCIÓN: separar el "escaparate" del "contenido":
//   1. Hero: título + descripción + botón.
//   2. Escaparate: la captura a ANCHO COMPLETO (ya no compite con el texto).
//   3. Métricas (opcional): tarjetas con números clave del frontmatter.
//   4. Contenido: sidebar estrecho (sticky) + columna de lectura ancha.
//      Como la sidebar es sticky, acompaña al texto mientras haces scroll,
//      así que NO queda hueco sin importar cuánto texto haya.
//   5. Galería (igual que antes) + navegación a proyecto anterior/siguiente.
// =============================================================================

// useMemo es NUEVO: guarda el resultado de un cálculo para no repetirlo en cada render.
import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
// Link es NUEVO: navega a otra ruta sin recargar la página (lo usamos en "anterior/siguiente").
import { useParams, useNavigate, Link } from 'react-router-dom';
import { marked } from 'marked';
import { LazyImage } from '../components/LazyImage';
// getProjects es NUEVO: necesitamos la lista completa para saber cuál es el anterior/siguiente.
import { getProjectBySlug, getProjects } from '../services/projects';
import NotFound from './NotFound';

// --- NUEVO: nombres "bonitos" para el campo `category` del frontmatter ---
// Record<string, string> = un objeto cuyas claves y valores son texto.
// Si una categoría no está aquí, más abajo usamos el texto original como respaldo.
const CATEGORY_LABELS: Record<string, string> = {
  python: 'Python',
  javascript: 'JavaScript',
  wordpress: 'WordPress',
  apps: 'Aplicaciones',      // valor real que usa authapp-mfa.md
  n8n: 'Automatización',     // valor real que usa automatizacion-n8n.md
};

// --- NUEVO: convierte el markdown a HTML y lo "limpia" para las tarjetas ---
// Por qué existe: en tus .md los puntos son "- **Título:** texto". Queremos mostrar
// el título en su propia línea SIN los dos puntos finales (se ve más limpio).
// La expresión regular busca "<li><strong>Algo:</strong>" y lo cambia por
// "<li><strong>Algo</strong>" (quita solo los ":"). `[^<]*?` = cualquier texto sin
// etiquetas; `g` = aplicar a todas las coincidencias, no solo la primera.
const renderBody = (md: string): string =>
  (marked(md) as string).replace(
    /<li><strong>([^<]*?):<\/strong>/g,
    '<li><strong>$1</strong>'
  );

// --- MINI COMPONENTE: WIREFRAME ANDROID (SIN CAMBIOS respecto al original) ---
const MobileMockup = ({ src, isLightbox }: { src: string; isLightbox: boolean }) => {
  const sizeClasses = isLightbox
    ? 'h-[68vh] md:h-[82vh] aspect-[9/19.5] max-w-[85vw]'
    : 'w-[120px] sm:w-[170px] aspect-[9/19.5] hover:scale-[1.03] active:scale-95 cursor-zoom-in';

  return (
    <div className={`relative ${sizeClasses} bg-brand-bg rounded-[1.2rem] md:rounded-[1.5rem] border-[4px] md:border-[5px] border-brand-border shadow-2xl shadow-brand-bg/50 overflow-hidden ring-1 ring-brand-border/80 shrink-0 transition-transform duration-300 flex flex-col`}>
      <div className="absolute top-[20%] -right-[4px] md:-right-[5px] w-[2px] md:w-[3px] h-8 md:h-10 bg-brand-border rounded-l-md"></div>
      <div className="absolute top-[32%] -right-[4px] md:-right-[5px] w-[2px] md:w-[3px] h-6 md:h-7 bg-brand-border rounded-l-md"></div>
      <div className="absolute top-1.5 md:top-2 inset-x-0 mx-auto w-2.5 h-2.5 md:w-3 md:h-3 bg-brand-bg rounded-full z-20 shadow-[inset_0_-1px_2px_var(--color-brand-accent)] opacity-80 ring-1 ring-brand-border/80"></div>
      <div className="absolute top-0.5 md:top-1 inset-x-0 mx-auto w-6 md:w-8 h-0.5 md:h-1 bg-brand-surface-subtle rounded-full z-20"></div>

      <LazyImage
        src={src}
        alt="Captura App"
        className="object-fill"
        wrapperClassName="relative w-full h-full bg-brand-bg overflow-hidden rounded-[1rem] md:rounded-[1.2rem]"
      />

      {!isLightbox && (
        <div className="absolute inset-0 bg-linear-to-tr from-transparent via-white/5 to-transparent opacity-10 pointer-events-none z-30"></div>
      )}
    </div>
  );
};

export default function ProjectDetailV2() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Buscamos el proyecto ANTES de los hooks que dependen de él.
  const project = getProjectBySlug(slug ?? '');

  // NUEVO — useMemo: convierte el markdown a HTML solo cuando cambia `project`.
  // REGLA DE REACT: todos los hooks (useState, useEffect, useMemo...) deben
  // ejecutarse SIEMPRE y en el mismo orden, por eso este va antes del `return` de abajo.
  // `project ? ... : ''` = si no hay proyecto, devolvemos texto vacío para no romper.
  const bodyHtml = useMemo(() => (project ? renderBody(project.body) : ''), [project]);

  // Lista de imágenes: igual que el original. Si no hay `images`, usa `imageUrl`.
  const mainGallery: string[] = project?.images || (project?.imageUrl ? [project.imageUrl] : []);

  const getNextIndex = (current: number, dir: 'next' | 'prev', total: number) =>
    dir === 'next' ? (current + 1) % total : (current - 1 + total) % total;

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setIsLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
    document.body.style.overflow = 'auto';
  };

  // NUEVO — Teclado en el lightbox: Esc cierra, ← → navegan.
  // El efecto solo se activa cuando el lightbox está abierto.
  // La función que devolvemos (return () => ...) se llama al cerrar o al salir de la
  // página: QUITA el listener. Sin esto, se acumularían listeners "fantasma".
  useEffect(() => {
    if (!isLightboxOpen) return;
    const total = mainGallery.length;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight' && total > 1) setLightboxIndex((i) => getNextIndex(i, 'next', total));
      if (e.key === 'ArrowLeft' && total > 1) setLightboxIndex((i) => getNextIndex(i, 'prev', total));
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      // Seguro extra: si cambias de página con el lightbox abierto, devolvemos el scroll.
      document.body.style.overflow = 'auto';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLightboxOpen, mainGallery.length]);

  // SI EL PROYECTO NO EXISTE, RENDERIZAMOS LA PÁGINA 404 (igual que el original)
  if (!project) {
    return <NotFound />;
  }

  // --- NUEVO: datos para "anterior / siguiente" ---
  const allProjects = getProjects();
  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
  // El módulo (%) hace que después del último vuelva al primero y viceversa (carrusel).
  const prevProject = allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  // Etiqueta de categoría: la "bonita" si existe; si no, el texto original.
  const categoryLabel = project.category ? CATEGORY_LABELS[project.category] ?? project.category : null;

  // ---------------------------------------------------------------------------
  // LIGHTBOX (SIN CAMBIOS respecto al original)
  // ---------------------------------------------------------------------------
  const lightboxModal = isLightboxOpen && createPortal(
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-brand-bg/95 backdrop-blur-xl animate-fade-in touch-none"
      onClick={closeLightbox}
    >
      <button
        onClick={closeLightbox}
        className="absolute top-4 left-4 md:top-6 md:left-6 z-[9999] inline-flex items-center gap-2 text-xs md:text-sm font-medium text-brand-text hover:text-brand-accent transition-colors bg-brand-surface/90 border border-brand-border px-4 py-2.5 rounded-xl active:scale-95 backdrop-blur-md shadow-xl cursor-pointer"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        Cerrar Galería
      </button>

      {mainGallery.length > 1 && (
        <button
          onClick={(e) => { e.stopPropagation(); setLightboxIndex((prev) => getNextIndex(prev, 'prev', mainGallery.length)); }}
          className="absolute left-3 md:left-8 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-brand-surface/90 border border-brand-border text-brand-text flex items-center justify-center hover:bg-brand-surface hover:text-brand-accent z-[9995] transition-colors backdrop-blur-md cursor-pointer shadow-lg"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
      )}

      <div className="relative flex items-center justify-center w-full h-full px-12 md:px-16" onClick={(e) => e.stopPropagation()}>
        {project.wireframeType === 'mobile' ? (
          <MobileMockup src={mainGallery[lightboxIndex]} isLightbox={true} />
        ) : (
          <LazyImage
            src={mainGallery[lightboxIndex]}
            alt="Vista Ampliada"
            className="object-contain"
            wrapperClassName="w-auto h-auto max-w-full max-h-[85vh] rounded-md ring-1 ring-white/10 shadow-2xl bg-transparent"
          />
        )}
      </div>

      {mainGallery.length > 1 && (
        <button
          onClick={(e) => { e.stopPropagation(); setLightboxIndex((prev) => getNextIndex(prev, 'next', mainGallery.length)); }}
          className="absolute right-3 md:right-8 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-brand-surface/90 border border-brand-border text-brand-text flex items-center justify-center hover:bg-brand-surface hover:text-brand-accent z-[9995] transition-colors backdrop-blur-md cursor-pointer shadow-lg"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      )}

      {mainGallery.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[9999] text-brand-muted text-[11px] md:text-xs font-mono tracking-widest bg-brand-surface/90 border border-brand-border px-4 py-2 rounded-lg backdrop-blur-md">
          {lightboxIndex + 1} / {mainGallery.length}
        </div>
      )}
    </div>,
    document.body
  );

  return (
    <>
      <main className="w-full max-w-[1100px] min-w-0 mx-auto px-5 md:px-6 py-6 md:py-10 pb-28 md:pb-16 min-h-screen animate-page-enter">

        {/* BOTÓN VOLVER (SIN CAMBIOS) */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-medium text-brand-muted hover:text-brand-text transition-colors bg-brand-surface/60 border border-brand-border px-3 py-1.5 rounded-lg active:scale-95 cursor-pointer"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            Volver a Proyectos
          </button>
        </div>

        {/* =====================================================================
            1. HERO — NUEVO
            Ahora el header solo lleva: eyebrow, título, subtítulo, descripción y
            botón. Los chips de tecnologías se mudaron a la sidebar (más abajo)
            para que el hero no crezca cuando la descripción es larga.
            ===================================================================== */}
        <header className="mb-10 md:mb-14 max-w-3xl">
          {/* EYEBROW: categoría + badge "Nuevo". Solo se pinta si hay alguno de los dos. */}
          {(categoryLabel || project.badge) && (
            <div className="flex items-center gap-3 mb-4">
              {categoryLabel && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-accent">
                  {categoryLabel}
                </span>
              )}
              {/* `project.isNew && project.badge`: solo si es nuevo Y tiene texto de badge */}
              {project.isNew && project.badge && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider text-brand-accent bg-brand-primary/15 border border-brand-accent/30">
                  {project.badge}
                </span>
              )}
            </div>
          )}

          {/* `text-balance` reparte las palabras para que el título no deje una palabra sola en la última línea */}
          <h1 className="text-3xl md:text-5xl font-bold text-brand-text tracking-tight leading-[1.1] text-balance mb-4">
            {project.title}
          </h1>

          {/* NUEVO: tu frontmatter ya tenía `subtitle` pero la página nunca lo mostraba */}
          {project.subtitle && (
            <p className="text-base md:text-lg text-brand-accent/90 font-medium mb-4">{project.subtitle}</p>
          )}

          <p className="text-sm md:text-base text-brand-muted leading-relaxed mb-7">{project.description}</p>

          {project.projectUrl && (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-primary hover:bg-brand-accent text-brand-text font-semibold text-xs rounded-xl transition-all shadow-md shadow-brand-primary/20 active:scale-95 w-full sm:w-auto"
            >
              <span>Visitar Sitio en Vivo</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            </a>
          )}
        </header>

        {/* =====================================================================
            2. ESCAPARATE — NUEVO
            La captura ocupa TODO el ancho del contenedor. Ya no comparte fila con
            el texto, así que el largo del texto deja de afectar su tamaño.
            ===================================================================== */}
        {mainGallery.length > 0 && (
          <section className="relative mb-10 md:mb-14" aria-label="Vista previa del proyecto">
            {/* Resplandor azul detrás: un div con gradiente + blur. `aria-hidden` lo oculta a lectores
                de pantalla (es solo decoración) y `pointer-events-none` evita que bloquee clics. */}
            <div
              aria-hidden="true"
              className="absolute -inset-x-4 -top-6 bottom-0 bg-linear-to-b from-brand-primary/25 via-brand-primary/5 to-transparent blur-3xl rounded-[3rem] pointer-events-none"
            ></div>

            {project.wireframeType === 'mobile' ? (
              // MÓVIL: en vez de UN teléfono, mostramos hasta 3 lado a lado.
              // .slice(0, 3) toma los 3 primeros; .map recorre cada uno y pinta un teléfono.
              // `idx` se pasa a openLightbox para abrir justo esa imagen.
              <div className="relative flex justify-center items-center gap-4 sm:gap-8 py-8 md:py-10 bg-brand-surface/30 border border-brand-border/60 rounded-2xl backdrop-blur-sm">
                {mainGallery.slice(0, 3).map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => openLightbox(idx)}
                    // El del medio sube un poco (translate) para dar profundidad. Solo se aplica si hay 3.
                    className={mainGallery.length >= 3 && idx === 1 ? '-translate-y-3 md:-translate-y-5' : ''}
                  >
                    <MobileMockup src={img} isLightbox={false} />
                  </div>
                ))}
              </div>
            ) : (
              // WEB / BROWSER: marco de navegador (como el original) pero a ancho completo.
              <div
                className="relative w-full bg-brand-bg border border-brand-border rounded-2xl overflow-hidden shadow-2xl shadow-black/60 select-none cursor-zoom-in group"
                onClick={() => openLightbox(0)}
              >
                <div className="h-9 bg-brand-surface/90 border-b border-brand-border px-4 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="w-2.5 h-2.5 rounded-full bg-brand-surface-subtle"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-brand-surface-subtle"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-brand-surface-subtle"></div>
                  </div>
                  {project.projectUrl && (
                    <div className="flex-1 min-w-0 max-w-[260px] bg-brand-bg/80 border border-brand-border/80 rounded-md px-3 py-0.5 text-[10px] md:text-[11px] text-brand-muted font-mono tracking-tight truncate text-center mx-auto">
                      {project.projectUrl.replace(/^https?:\/\//, '')}
                    </div>
                  )}
                  <div className="text-[10px] md:text-[11px] text-brand-muted font-mono shrink-0">Zoom +</div>
                </div>

                <LazyImage
                  src={mainGallery[0]}
                  alt="Captura web principal"
                  // NUEVO: esta imagen está arriba del todo (above the fold). `loading="lazy"` le dice
                  // al navegador "bájala cuando puedas"; aquí queremos lo contrario. Estas props
                  // pisan el lazy porque LazyImage hace {...props} DESPUÉS de su loading="lazy".
                  loading="eager"
                  fetchPriority="high"
                  className="block object-top transition-transform duration-700 group-hover:scale-[1.02]"
                  wrapperClassName="w-full aspect-video"
                />
              </div>
            )}
          </section>
        )}

        {/* =====================================================================
            3. MÉTRICAS — NUEVO (opcional)
            Solo aparece si el .md define `metrics` en su frontmatter.
            `project.metrics?.length` = "si existe y tiene al menos 1 elemento".
            flex + flex-wrap + flex-1: las tarjetas se reparten el ancho por igual
            sin importar si son 2, 3 o 4, y bajan de línea en pantallas chicas.
            ===================================================================== */}
        {project.metrics && project.metrics.length > 0 && (
          <section className="mb-12 md:mb-16 flex flex-wrap gap-3 md:gap-4" aria-label="Métricas clave">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="flex-1 min-w-[140px] rounded-2xl border border-brand-border/60 bg-brand-surface/30 px-5 py-4 backdrop-blur-sm"
              >
                <div className="text-2xl md:text-3xl font-bold text-brand-text tracking-tight tabular-nums">{m.value}</div>
                <div className="mt-1 text-xs text-brand-muted leading-snug">{m.label}</div>
              </div>
            ))}
          </section>
        )}

        {/* =====================================================================
            4. CONTENIDO — NUEVO LAYOUT
            lg:grid-cols-[260px_1fr] = en pantallas grandes: sidebar de 260px fija
            y el resto (1fr) para el texto. En móvil es 1 columna (una sobre otra).
            items-start evita que la sidebar se estire a la altura del texto
            (si se estirara, `sticky` no funcionaría).
            ===================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 lg:gap-14 items-start mb-16">

          {/* SIDEBAR (ficha del proyecto) — sticky: se queda pegada mientras lees */}
          <aside className="w-full lg:sticky lg:top-24 rounded-2xl border border-brand-border/60 bg-brand-surface/30 p-5 backdrop-blur-sm relative overflow-hidden">
            {/* Línea de acento arriba (mismo detalle del card original) */}
            <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-brand-primary via-brand-accent/60 to-transparent"></div>

            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-muted mb-4">Ficha del proyecto</h2>

            {/* <dl> = lista de definiciones: <dt> es la etiqueta, <dd> su valor. Es la etiqueta
                semántica correcta para pares "campo → valor". */}
            <dl className="space-y-4">
              {categoryLabel && (
                <div>
                  <dt className="text-[11px] text-brand-muted mb-1">Categoría</dt>
                  <dd className="text-sm font-medium text-brand-text">{categoryLabel}</dd>
                </div>
              )}

              {project.techStack.length > 0 && (
                <div>
                  <dt className="text-[11px] text-brand-muted mb-2">Stack tecnológico</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span key={tech} className="px-2.5 py-1 bg-brand-surface border border-brand-border/80 rounded-md text-[11px] text-brand-muted font-medium">
                        {tech}
                      </span>
                    ))}
                  </dd>
                </div>
              )}

              {project.projectUrl && (
                <div>
                  <dt className="text-[11px] text-brand-muted mb-1">Enlace</dt>
                  <dd>
                    <a
                      href={project.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-brand-accent hover:text-brand-text transition-colors break-all"
                    >
                      {project.projectUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </aside>

          {/* ARTÍCULO (texto del .md). `min-w-0` es CLAVE en grids: sin esto, un texto largo sin
              espacios (como una ruta o un código) empuja el ancho de la columna y rompe el layout. */}
          <article className="min-w-0">
            {/* `project-prose` es una clase NUESTRA, definida en style.css (ver archivo de CSS).
                Ahí se estilan los <p>, <h3>, <ul>, <li>, <code>, etc. que genera marked. */}
            <div className="project-prose" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
          </article>
        </div>

        {/* GALERÍA COMPLETA (SIN CAMBIOS de lógica; solo borde y título más sutiles) */}
        {mainGallery.length > 1 && (
          <div className="w-full pt-10 border-t border-brand-border/40">
            <h3 className="text-lg md:text-xl font-bold text-brand-text mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-brand-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
              Galería del Proyecto
            </h3>

            <div className={`grid gap-2 sm:gap-4 md:gap-6 ${
              project.wireframeType === 'mobile'
                ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
            }`}>
              {mainGallery.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => openLightbox(idx)}
                  className="group relative rounded-xl overflow-hidden border border-brand-border bg-brand-surface/50 cursor-zoom-in shadow-sm hover:border-brand-accent/50 transition-all duration-300"
                >
                  <LazyImage
                    src={img}
                    alt={`${project.title} - Captura ${idx + 1}`}
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-110"
                    wrapperClassName={project.wireframeType === 'mobile' ? 'w-full aspect-[9/19.5]' : 'w-full aspect-video'}
                  />
                  <div className="absolute inset-0 bg-brand-bg/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                    <div className="bg-brand-bg/90 text-brand-text p-2 md:p-3 rounded-full backdrop-blur-md shadow-xl transform scale-90 group-hover:scale-100 transition-transform duration-300">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="11" y1="11" x2="21" y2="21"></line><circle cx="7" cy="7" r="4"></circle><line x1="7" y1="5" x2="7" y2="9"></line><line x1="5" y1="7" x2="9" y2="7"></line></svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================================================
            5. ANTERIOR / SIGUIENTE — NUEVO
            Mantiene al visitante explorando tu portafolio en vez de salir.
            Solo se muestra si hay más de un proyecto.
            ===================================================================== */}
        {allProjects.length > 1 && (
          <nav className="mt-16 grid grid-cols-1 sm:grid-cols-2 gap-4" aria-label="Otros proyectos">
            <Link
              to={`/proyectos/${prevProject.slug}`}
              className="group rounded-2xl border border-brand-border/60 bg-brand-surface/30 p-5 transition-all duration-300 hover:border-brand-accent/50 hover:bg-brand-surface/50"
            >
              <span className="text-[11px] uppercase tracking-[0.18em] text-brand-muted">← Anterior</span>
              <span className="block mt-1.5 text-sm md:text-base font-semibold text-brand-text group-hover:text-brand-accent transition-colors line-clamp-2">
                {prevProject.title}
              </span>
            </Link>

            <Link
              to={`/proyectos/${nextProject.slug}`}
              className="group rounded-2xl border border-brand-border/60 bg-brand-surface/30 p-5 transition-all duration-300 hover:border-brand-accent/50 hover:bg-brand-surface/50 sm:text-right"
            >
              <span className="text-[11px] uppercase tracking-[0.18em] text-brand-muted">Siguiente →</span>
              <span className="block mt-1.5 text-sm md:text-base font-semibold text-brand-text group-hover:text-brand-accent transition-colors line-clamp-2">
                {nextProject.title}
              </span>
            </Link>
          </nav>
        )}
      </main>

      {lightboxModal}
    </>
  );
}
