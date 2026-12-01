---
title: Kiosko de Autochequeo Aeronáutico | Impresión Directa AEA
description: Agente autónomo en Python para kioskos de autochequeo que intercepta tarjetas de embarque en memoria vía CDP, decodifica IATA BCBP e imprime directamente en hardware térmico ATB bajo protocolo AEA sin middleware propietario.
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
- "/projects/kiosko-autochequeo/arquitectura.png"
---

Desarrollo de un agente autónomo en segundo plano para kioskos de autochequeo aeronáutico, diseñado para permitir que los pasajeros completen su *web check-in* y obtengan su tarjeta de embarque física de forma automática, **eliminando por completo la dependencia de terminales dedicadas y software intermediario (*middleware*) de impresión**.

El sistema orquesta un navegador en modo kiosko, intercepta documentos efímeros en memoria (`blob:`) en ~70 ms, extrae los datos de vuelo bajo el estándar **IATA BCBP (Resolución 792)** y se comunica directamente con impresoras térmicas ATB mediante protocolo industrial **AEA**.

### Enfoque Técnico
- **Intercepción en Memoria y Privacidad (CDP):** Cliente WebSocket sobre **Chrome DevTools Protocol** que captura el PDF directamente desde la memoria del navegador antes de renderizarse, inyecta *overlays* de estado en tiempo real y purga completamente la sesión del pasajero (*cookies*, caché, *storage* e historial) en ~1.7 s sin reiniciar el navegador.
- **Motor Híbrido de Extracción y Protocolo AEA:** Decodificación de códigos **PDF417 (IATA BCBP)** combinada con lectura nativa de texto y respaldo OCR, generando tramas de ancho fijo enviadas por puerto serial virtual (`pyserial`) con enmarcado `STX`/`ETX`, gestión automática de plantillas residentes y confirmación física de impresión (~3.5 s).
- **Resiliencia y Despliegue Offline:** Cola de impresión persistente en disco con escrituras atómicas y *exponential backoff* para tolerar apagones o desconexiones sin perder tarjetas, empaquetada en un instalador único offline (`.exe`) con **NSIS** y entorno portable de **Python 3.13**.