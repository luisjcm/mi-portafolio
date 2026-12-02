---
title: Kiosko de Autochequeo Aeronáutico | Impresión Directa AEA
description: Agente autónomo en Python para kioskos de autochequeo que intercepta tarjetas de embarque en memoria vía CDP, decodifica IATA BCBP e imprime directamente en hardware térmico ATB bajo protocolo AEA en ~5 segundos.
metrics: 
- value: "~5 s"
  label: "De web check-in a boarding pass físico"
techStack: ['Python', 'Asyncio', 'WebSockets', 'PyMuPDF', 'PySerial', 'NSIS']
wireframeType: "browser"
imageUrl: "/projects/kiosko-autochequeo/kiosko.png"
projectUrl: ""
isNew: true
badge: "Nuevo"
order: 8
category: "python"
images:
- "/projects/kiosko-autochequeo/kiosko.png"
- "/projects/kiosko-autochequeo/kiosko1.png"
- "/projects/kiosko-autochequeo/kiosko2.png"
- "/projects/kiosko-autochequeo/kiosko3.png"
- "/projects/kiosko-autochequeo/kiosko4.png"
---

Desarrollo de un agente autónomo en segundo plano para kioskos de autochequeo aeronáutico, diseñado para que los pasajeros completen su *web check-in* y obtengan su *boarding pass* físico en **~5 segundos**, **eliminando por completo la dependencia de terminales dedicadas y software intermediario (*middleware*) de impresión**.

El sistema orquesta un navegador en modo kiosko, intercepta documentos efímeros en memoria (`blob:`) en **0,07 s**, procesa la tarjeta en **0,3 s** (optimizado desde 31 s iniciales) y se comunica directamente con impresoras térmicas ATB bajo el estándar industrial **AEA**, logrando imprimir lotes de 3 pasajeros en **14 s**.

### Enfoque Técnico
- **Intercepción en Memoria y UX Sincronizada (CDP):** Cliente WebSocket sobre **Chrome DevTools Protocol** que captura el PDF antes de renderizarse, inyecta una interfaz animada que emula el avance del rodillo térmico —confirmando solo tras recibir respuesta física del hardware— y purga *cookies*, caché, *storage* e historial automáticamente al finalizar o tras 120 s de inactividad.
- **Extracción Híbrida de Alta Velocidad y Protocolo AEA:** Lectura de códigos **PDF417 (IATA BCBP Res. 792)** combinada con extracción dirigida en **8 zonas fijas** y validación cruzada de asiento (con *fallback* automático a OCR general en ~4 s ante cambios de diseño). Las tramas de ancho fijo se envían por puerto serial virtual (`pyserial`) con enmarcado `STX`/`ETX` y gestión automática de plantillas residentes.
- **Resiliencia, Modo Desarrollador y Despliegue Offline:** Cola de impresión persistente en disco con reintentos automáticos (*backoff* de 5 a 60 s) tolerante a apagones y vencimiento de seguridad a los 30 min. Incluye un **Modo Desarrollador** aislado que genera tarjetas sintéticas (1 a 6 pasajeros) como pestañas `blob:` para pruebas *end-to-end*, todo empaquetado en un instalador único offline (`.exe`) con **NSIS** y **Python 3.13** portable.