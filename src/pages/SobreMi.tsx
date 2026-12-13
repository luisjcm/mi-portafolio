import React, { useEffect, useState } from 'react';


  // Subcomponente aislado para la animación
const AnimatedTerminal = () => {
  const [text, setText] = useState('');
  
  const fullText = `const luisjcm = {
  rol: 'Freelance Web Developer',
  ubicacion: 'Barcelona, Venezuela',
  stackPrincipal: [
    'React', 'Tailwind CSS',
    'WordPress', 'Elementor'
  ],
  entorno: [
  'Linux Ubuntu', 'Windows', 
  'VS Code', 'GitHub'
  ],
  estado: 'Desarrollando...'
};`;

  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      setText(fullText.slice(0, currentIndex));
      currentIndex++;
      if (currentIndex > fullText.length) {
        clearInterval(interval);
      }
    }, 35); 
    return () => clearInterval(interval);
  }, [fullText]);

  // Parseador seguro: Usa tokens invisibles
// Parseador de sintaxis con colores hardcodeados profesionales estilo VS Code
  const highlight = (code: string) => {
    let res = code
      // 1. Strings (Comillas simples y contenido) -> #a5d6ff (Azul claro/blanquecino)
      .replace(/'[^']*'/g, (m) => `\x01${m}\x02`)
      // 2. Palabras clave (const) -> #ff7b72 (Rojo/Coral)
      .replace(/\b(const)\b/g, (m) => `\x03${m}\x04`)
      // 3. Claves de objetos y variable principal -> #79c0ff (Azul IDE)
      .replace(/\b(luisjcm|rol|ubicacion|stackPrincipal|entorno|estado)\b/g, (m) => `\x05${m}\x06`)
      // 4. Símbolos, llaves y puntuación ({}, [], :, , =) -> #e6edf3 (Blanco suave)
      .replace(/([={}\[\].,])/g, (m) => `\x07${m}\x08`);

    res = res
      .replace(/\x01/g, '<span class="text-[#ecf4fc]">') // Strings
      .replace(/\x02/g, '</span>')
      .replace(/\x03/g, '<span class="text-[#ff7b72]">') // Keyword 'const'
      .replace(/\x04/g, '</span>')
      .replace(/\x05/g, '<span class="text-[#3ca4ff]">') // Propiedades y variable
      .replace(/\x06/g, '</span>')
      .replace(/\x07/g, '<span class="text-[#e6edf3]">') // Llaves y símbolos
      .replace(/\x08/g, '</span>');

    return { __html: res };
  };

  return (
    <div className="w-full rounded-xl overflow-hidden border border-brand-border/60 bg-brand-bg shadow-2xl relative group">
      
      {/* 1. PASO: Inyectamos la animación suave estilo VS Code */}
      <style>{`
        @keyframes vscodeSmoothBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .animate-vscode-blink {
          animation: vscodeSmoothBlink 1s ease-in-out infinite;
        }
      `}</style>

      <div className="absolute inset-0 bg-linear-to-tr from-brand-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      {/* Barra superior estilo Mac */}
      <div className="flex items-center px-4 py-3 bg-brand-surface-subtle border-b border-brand-border/40">
        <div className="flex space-x-2">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
          <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
        </div>
        <div className="mx-auto text-[11px] text-brand-muted font-mono">luisjcm.ts</div>
      </div>
      
      {/* Contenedor con ALTURA FIJA */}
      <div className="p-5 h-[340px] sm:h-[380px] md:h-[440px] font-mono text-[10px] sm:text-[12px] md:text-[14px] leading-loose overflow-x-auto whitespace-pre-wrap text-brand-text">
        <code dangerouslySetInnerHTML={highlight(text)}></code>
        
        {/* 2. PASO: Aplicamos la nueva clase 'animate-vscode-blink' al cursor */}
        <span className="inline-block w-[1.5px] sm:w-[2px] h-3 sm:h-4 md:h-5 bg-brand-accent animate-vscode-blink align-middle ml-[1px] -mt-0.5"></span>
      </div>
    </div>
  );
};

export default function SobreMi() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden pb-20 animate-page-enter">

      <div className="max-w-6xl mx-auto px-6 mt-20 md:mt-24 relative z-10">
        
        {/* CABECERA ESTANDARIZADA */}
        <header className="flex flex-col gap-3 mb-10 md:mb-12 relative z-10">
          <h1 className="text-3xl md:text-4xl font-bold text-brand-text tracking-tight m-0">
            Sobre Mí
          </h1>
          <p className="text-[14px] md:text-lg text-brand-muted leading-relaxed max-w-2xl m-0">
            Desarrollador Freelance Web y Soporte TI. Mi trayectoria me ha enseñado que el buen diseño web requiere una base técnica impecable. Traduzco requerimientos complejos en aplicaciones web rápidas, responsivas y listas para escalar.
          </p>
        </header>

        {/* CONTENIDO PRINCIPAL A 3 COLUMNAS (12 Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* SECCIÓN IZQUIERDA: GRÁFICO TECH (Ocupa 8 columnas) */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* GRÁFICO TECNOLÓGICO ANIMADO */}
            <AnimatedTerminal />

          </div>

          {/* SECCIÓN DERECHA: TIMELINES (Ocupa 4 columnas) */}
          <div className="lg:col-span-4 space-y-10 lg:pl-6 lg:border-l border-brand-border/30 pt-4 lg:pt-0">
            
            {/* EXPERIENCIA CORE */}
            <div>
              <h3 className="text-xs font-bold text-brand-text tracking-widest uppercase mb-6 pb-2 border-b border-brand-border/50 inline-block">
                Experiencia Laboral
              </h3>
              <div className="space-y-6">
                <div className="relative pl-5 border-l border-brand-accent/30 hover:border-brand-accent transition-colors">
                  <div className="absolute w-2.5 h-2.5 bg-brand-accent rounded-full -left-[5.5px] top-1 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                  <h4 className="text-brand-text font-semibold text-[14px]">Analista de HelpDesk IT</h4>
                  <p className="text-brand-muted text-[13px] mt-1">Avior Airlines • 2020 - Presente.</p>
                </div>
                <div className="relative pl-5 border-l border-brand-border hover:border-brand-accent/50 transition-colors">
                  <div className="absolute w-2 h-2 bg-brand-surface-subtle rounded-full -left-[4.5px] top-1.5"></div>
                  <h4 className="text-brand-text font-semibold text-[14px]">Web Developer WordPress</h4>
                  <p className="text-brand-muted text-[13px] mt-1">Freelance</p>
                </div>
                <div className="relative pl-5 border-l border-brand-border hover:border-brand-accent/50 transition-colors">
                  <div className="absolute w-2 h-2 bg-brand-surface-subtle rounded-full -left-[4.5px] top-1.5"></div>
                  <h4 className="text-brand-text font-semibold text-[14px]">Agente de Centro de Contacto Telefónico</h4>
                  <p className="text-brand-muted text-[13px] mt-1">Avior Airlines • 2018 - 2020</p>
                </div>
              </div>
            </div>

            {/* EDUCACIÓN */}
            <div>
              <h3 className="text-xs font-bold text-brand-text tracking-widest uppercase mb-6 pb-2 border-b border-brand-border/50 inline-block">
                Educación
              </h3>
              <div className="space-y-6">
                <div className="relative pl-5 border-l border-brand-accent/30 hover:border-brand-accent transition-colors">
                  <div className="absolute w-2.5 h-2.5 bg-brand-accent rounded-full -left-[5.5px] top-1 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                  <h4 className="text-brand-text font-semibold text-[14px]">Diplomado en Instrumentación Industrial y Petrolera</h4>
                  <p className="text-brand-muted text-[13px] mt-1">Centro Educativo Tecnológico - CETEC</p>
                </div>
                <div className="relative pl-5 border-l border-brand-accent/30 hover:border-brand-accent transition-colors">
                  <div className="absolute w-2.5 h-2.5 bg-brand-surface-subtle rounded-full -left-[5.5px] top-1 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                  <h4 className="text-brand-text font-semibold text-[14px]">Master in Full Stack Developer</h4>
                  <p className="text-brand-muted text-[13px] mt-1">DiplomadosOnline.com</p>
                </div>
                <div className="relative pl-5 border-l border-brand-border hover:border-brand-accent/50 transition-colors">
                  <div className="absolute w-2 h-2 bg-brand-surface-subtle rounded-full -left-[4.5px] top-1.5"></div>
                  <h4 className="text-brand-text font-semibold text-[14px]">Ingeniería de Sistemas</h4>
                  <p className="text-brand-muted text-[13px] mt-1">I.U.P "Santiago Mariño"</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}