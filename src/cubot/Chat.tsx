import React, { useState, useRef, useEffect } from 'react';
import { Bot } from 'lucide-react';
import { supabase } from './supabaseClient';
import { getAIResponse } from './aiClient';

// Tipados estrictos
interface UserData { nombre: string; correo: string; }
interface Message { id: string; text: string; sender: 'user' | 'bot'; }

// Función avanzada para formatear Markdown básico
const formatMessageText = (text: string) => {
  let formatted = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-brand-text font-semibold">$1</strong>')
    .replace(/__(.*?)__/g, '<strong class="text-brand-text font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
    .replace(/_(.*?)_/g, '<em class="italic">$1</em>');

  formatted = formatted.replace(/\n/g, '<br />');
  return { __html: formatted };
};

// =============================================================================
// NUEVO — GORRITO NAVIDEÑO (guiño temporal)
// =============================================================================

// ¿Estamos en temporada navideña? Devuelve true del 1 de diciembre al 6 de enero.
// OJO: en JavaScript los meses van de 0 a 11, así que diciembre = 11 y enero = 0.
// Como se calcula con la fecha del visitante, el gorro se apaga solo en enero:
// no tienes que acordarte de quitarlo ni volver a desplegar.
const isChristmasSeason = (): boolean => {
  const now = new Date();                       // fecha y hora actual del navegador
  const month = now.getMonth();                 // 0 = enero ... 11 = diciembre
  return month === 11 || (month === 0 && now.getDate() <= 6);
};

// Se evalúa UNA vez al cargar la página (no en cada render), porque la fecha no cambia
// mientras alguien navega por el portafolio.
const SHOW_SANTA_HAT = isChristmasSeason();

// El dibujo del gorro. Es un SVG en línea (código, no una imagen): pesa casi nada,
// no hace una petición de red extra y se ve nítido en cualquier pantalla.
// `viewBox="0 0 64 56"` define el "lienzo" interno en el que dibujamos (64 de ancho × 56 de alto);
// el tamaño real en pantalla lo decide el className (w-9 = 36 px) y el SVG se escala solo.
const SantaHat = () => (
  <svg
    viewBox="0 0 64 56"
    // aria-hidden: es decoración, que los lectores de pantalla lo ignoren.
    aria-hidden="true"
    // absolute -top-4 -left-1.5: lo pega arriba a la izquierda del botón, sobresaliendo del círculo.
    // -rotate-12: lo inclina 12° para que parezca puesto con gracia y no pegado recto.
    // pointer-events-none: los clics "atraviesan" el gorro y llegan al botón.
    // drop-shadow: sombrita suave para que se despegue del fondo oscuro.
    // (Ajustado tras verlo en pantalla: antes -top-4 -left-2 lo dejaba flotando a la izquierda;
    //  ahora baja 4 px y se acerca 4 px, así el ribete se asienta sobre el borde del círculo.)
    className="absolute -top-3 -left-1 w-9 md:w-10 -rotate-12 pointer-events-none drop-shadow-md"
  >
    {/* Cuerpo rojo: sube desde la base, se curva y el pico cae hacia la derecha. */}
    <path d="M10 44 C12 24 24 8 42 7 C52 6 58 14 58 24 L54 44 Z" fill="#dc2626" />
    {/* Pliegue más oscuro a la derecha: da volumen para que no se vea plano. */}
    <path d="M42 7 C52 6 58 14 58 24 L54 44 L40 44 C46 34 47 18 42 7 Z" fill="#b91c1c" />
    {/* Pompón blanco en la punta del pico. */}
    <circle cx="57" cy="26" r="7" fill="#f8fafc" />
    {/* Ribete blanco de la base: un rectángulo con las esquinas redondeadas (rx). */}
    <rect x="4" y="40" width="54" height="13" rx="6.5" fill="#f8fafc" />
    {/* Línea gris tenue en el ribete: sugiere textura de peluche. */}
    <rect x="8" y="46" width="46" height="2" rx="1" fill="#cbd5e1" opacity="0.7" />
  </svg>
);

export const Chat = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isRegistered, setIsRegistered] = useState<boolean>(false);
  const [userData, setUserData] = useState<UserData>({ nombre: '', correo: '' });
  
  // ESTADO PARA SABER SI ESTAMOS EN LA PÁGINA 404
  const [is404, setIs404] = useState<boolean>(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 1. ESCUCHAR LOS EVENTOS DE LA PÁGINA 404
  useEffect(() => {
    const handleEnter404 = () => {
      setIs404(true);
      setIsOpen(false); // Cierra el chat si estaba abierto
    };
    const handleLeave404 = () => setIs404(false);

    window.addEventListener('enter404', handleEnter404);
    window.addEventListener('leave404', handleLeave404);

    return () => {
      window.removeEventListener('enter404', handleEnter404);
      window.removeEventListener('leave404', handleLeave404);
    };
  }, []);

  // Bloqueo del scroll de la página de fondo
  useEffect(() => {
    if (isOpen && !is404) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    }
    return () => { 
      document.body.style.overflow = 'unset'; 
      document.documentElement.style.overflow = 'unset';
    };
  }, [isOpen, is404]);

  // Auto-scroll al último mensaje
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Manejadores de formularios
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const nombreLead = userData.nombre.trim();
    const correoLead = userData.correo.trim();

    if (nombreLead !== '' && correoLead !== '') {
      try {
        if (supabase) {
          await supabase.from('leads_portafolio').insert([{ nombre: nombreLead, correo: correoLead }]);
        }
      } catch (err) {
        console.error("Error de conexión:", err);
      } finally {
        setIsRegistered(true);
        setMessages([
          { id: '1', text: `¡Excelente, ${nombreLead}! Ya guardé tus datos. ¿En qué te puedo ayudar hoy?`, sender: 'bot' }
        ]);
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const userMsg = inputText.trim();
    if (!userMsg) return;

    const newUserMessage: Message = { id: Date.now().toString(), text: userMsg, sender: 'user' };
    setMessages((prev) => [...prev, newUserMessage]);
    setInputText('');
    setIsTyping(true);

    const formattedHistory = messages.map(msg => ({
      role: msg.sender === 'bot' ? 'assistant' : 'user',
      content: msg.text
    }));
    formattedHistory.push({ role: 'user', content: userMsg });

    try {
      const aiResponseText = await getAIResponse(formattedHistory);
      setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), text: aiResponseText, sender: 'bot' }]);
    } catch (error) {
      setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), text: "Tuve un pequeño cortocircuito, ¿puedes repetirlo?", sender: 'bot' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* --- BOTÓN FLOTANTE MINIMIZADO --- */}
      {!isOpen && (
        <button 
          onClick={() => !is404 && setIsOpen(true)}
          className={`fixed bottom-6 right-6 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center transition-all duration-300 z-50 group ${
            is404 
              ? 'bg-brand-surface border-2 border-brand-border cursor-not-allowed opacity-60 grayscale shadow-none' 
              : 'bg-brand-primary border-2 border-brand-accent shadow-brand-accent/50 hover:scale-110 cursor-pointer'
          }`}
          aria-label={is404 ? "Cubot desconectado" : "Abrir asistente virtual"}
          disabled={is404}
        >
          <span className={`transform transition-transform duration-300 ${!is404 && 'group-hover:rotate-12'}`}>
            {is404 ? (
              /* ÍCONO X.X DESCONECTADO */
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7 md:w-8 md:h-8 text-brand-muted">
                <path d="M12 8V4H8" />
                <rect width="16" height="12" x="4" y="8" rx="2" />
                <path d="M2 14h2" />
                <path d="M20 14h2" />
                <path d="M7.5 11L10.5 14" />
                <path d="M10.5 11L7.5 14" />
                <path d="M13.5 11L16.5 14" />
                <path d="M16.5 11L13.5 14" />
              </svg>
            ) : (
              /* ÍCONO NORMAL */
              <Bot className="w-7 h-7 md:w-8 md:h-8 text-brand-text" strokeWidth={1.5} />
            )}
          </span>
          
          {/* NUEVO: gorrito navideño. Solo en temporada (SHOW_SANTA_HAT) y solo si Cubot está
              conectado (!is404): un Cubot "desconectado" con gorro no tendría sentido. */}
          {SHOW_SANTA_HAT && !is404 && <SantaHat />}

          {/* Puntito rojo solo si no es 404 */}
          {!is404 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-alert opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-brand-alert border-2 border-brand-border"></span>
            </span>
          )}
        </button>
      )}

      {/* --- RESTO DE LA VENTANA DEL CHAT (Solo si no es 404) --- */}
      {isOpen && !is404 && (
        <div onClick={() => setIsOpen(false)} className="fixed inset-0 bg-brand-bg/60 backdrop-blur-xs z-40 transition-opacity duration-300" />
      )}

      {isOpen && !is404 && (
        <div className="fixed bottom-6 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[380px] max-w-sm h-[490px] max-h-[calc(100dvh-7rem)] bg-brand-bg border border-brand-border/90 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden animate-in fade-in zoom-in-95">
          
          <div className="bg-brand-surface/80 backdrop-blur-md p-4 border-b border-brand-border flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-brand-primary rounded-xl flex items-center justify-center shadow-brand-accent/50">
                <Bot className="w-5 h-5 text-brand-text" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-brand-muted font-bold text-sm leading-tight">Cubot</h3>
                <p className="text-brand-accent text-[11px] font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse"></span> En línea
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-brand-muted hover:text-brand-text p-1.5 rounded-lg hover:bg-brand-surface-subtle">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-3.5 bg-brand-bg">
            {!isRegistered ? (
              <div className="flex flex-col h-full justify-center">
                <div className="bg-brand-surface border border-brand-border p-4 rounded-2xl rounded-tl-sm mb-4 text-[13px] text-brand-muted leading-relaxed shadow-sm">
                  ¡Hola! Soy Cubot, el asistente virtual de Luis Jesús. Para brindarte una mejor experiencia, ¿me indicas tu nombre y correo profesional?
                </div>
                <form onSubmit={handleRegister} className="flex flex-col gap-2.5">
                  <input type="text" placeholder="Tu Nombre o Empresa" className="w-full bg-brand-surface/90 border border-brand-border text-brand-muted px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-brand-accent text-[13px]" value={userData.nombre} onChange={(e) => setUserData({ ...userData, nombre: e.target.value })} required />
                  <input type="email" placeholder="correo@ejemplo.com" className="w-full bg-brand-surface/90 border border-brand-border text-brand-muted px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-brand-accent text-[13px]" value={userData.correo} onChange={(e) => setUserData({ ...userData, correo: e.target.value })} required />
                  <button type="submit" className="w-full bg-brand-primary hover:bg-brand-accent text-brand-text font-semibold py-2.5 rounded-xl text-[13px] mt-1 shadow-md cursor-pointer transition-colors active:scale-98">Comenzar Chat</button>
                </form>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 text-[13px] leading-relaxed shadow-sm ${msg.sender === 'user' ? 'bg-brand-primary text-brand-text rounded-2xl rounded-tr-sm' : 'bg-brand-surface border border-brand-border text-brand-muted rounded-2xl rounded-tl-sm'}`} {...(msg.sender === 'bot' ? { dangerouslySetInnerHTML: formatMessageText(msg.text) } : { children: msg.text })} />
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-brand-surface border border-brand-border text-brand-muted px-3.5 py-2.5 rounded-2xl rounded-tl-sm text-sm flex gap-1.5 items-center shadow-sm">
                      <span className="w-1.5 h-1.5 bg-brand-bg rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-brand-bg rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
                      <span className="w-1.5 h-1.5 bg-brand-bg rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {isRegistered && (
            <div className="p-3 bg-brand-surface/60 border-t border-brand-border shrink-0">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input ref={inputRef} type="text" placeholder="Escribe tu pregunta..." className="flex-1 bg-brand-surface border border-brand-border text-brand-muted px-3.5 py-2 rounded-xl focus:outline-none focus:border-brand-accent text-[13px]" value={inputText} onChange={(e) => setInputText(e.target.value)} disabled={isTyping} autoComplete="off" maxLength={500} />
                <button type="submit" disabled={isTyping || !inputText.trim()} className="bg-brand-primary hover:bg-brand-accent disabled:bg-brand-surface-subtle disabled:text-brand-muted text-brand-text px-4 py-2 rounded-xl font-semibold text-[13px] transition-colors cursor-pointer shrink-0">Enviar</button>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
};