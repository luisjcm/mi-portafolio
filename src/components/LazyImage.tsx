import React, { useState } from 'react';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({ 
  src, 
  alt, 
  className = '', 
  wrapperClassName = '', 
  ...props 
}) => {
  // const [isLoaded, setIsLoaded] = useState(false); // ORIGINAL (se conserva para comparar)

  // NUEVO — en vez de guardar "¿cargó? sí/no" guardamos "¿CUÁL src cargó?".
  // Por qué: al navegar entre /proyectos/a y /proyectos/b React REUTILIZA este mismo
  // componente (mismo lugar del árbol, solo cambia la prop `src`). Un booleano se quedaba
  // en `true` y el navegador seguía pintando la imagen vieja mientras bajaba la nueva.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // Valores derivados: se recalculan en cada render comparando con el `src` ACTUAL.
  // Si `src` cambia, loadedSrc !== src → isLoaded pasa a false al instante (sin useEffect,
  // sin un render intermedio con el estado viejo).
  const isLoaded = loadedSrc === src;
  const hasError = failedSrc === src;

  return (
    <div className={`relative overflow-hidden bg-brand-surface ${wrapperClassName}`}>
      
      {/* Skeleton / Indicador de carga (z-20 para asegurar que tape cualquier texto nativo del navegador) */}
      {/* {!isLoaded && ( ... )}  ← condición ORIGINAL; ahora además excluimos el caso de error */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-brand-surface animate-pulse flex items-center justify-center z-20">
          <div className="w-5 h-5 border-2 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* NUEVO — si la imagen no existe (404) mostramos un aviso en vez de un spinner infinito */}
      {hasError && (
        <div className="absolute inset-0 bg-brand-surface flex items-center justify-center z-20 px-2 text-center">
          <span className="text-[10px] md:text-xs text-brand-muted">Imagen no disponible</span>
        </div>
      )}

      {/* Imagen real: text-transparent oculta el texto 'alt' mientras carga */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        // onLoad={() => setIsLoaded(true)}   ← ORIGINAL
        onLoad={() => setLoadedSrc(src)}   // NUEVO: anotamos QUÉ src terminó de cargar
        onError={() => setFailedSrc(src)}  // NUEVO: anotamos QUÉ src falló
        className={`w-full h-full object-cover transition-opacity duration-700 select-none ${
          isLoaded ? 'opacity-100' : 'opacity-0 text-transparent'
        } ${className}`}
        {...props}
      />
    </div>
  );
};