---
title: Simulador HMI/SCADA | Separador Bifásico V-101
description: Aplicación de escritorio en Python con interfaz HMI/SCADA en tiempo real para un separador bifásico petrolero, lazos de control PI y protecciones independientes.
techStack: ['Python', 'CustomTkinter', 'Matplotlib', 'NumPy', 'PyInstaller']
wireframeType: "browser"
imageUrl: "/projects/separador-v101/separador.png"
projectUrl: "https://github.com/luisjcm/separador-bifasico-v101"
isNew: true
badge: "Nuevo"
order: 10
category: "python"
images:
- "/projects/separador-v101/separador.png"
- "/projects/separador-v101/separador1.png"
- "/projects/separador-v101/separador2.png"
- "/projects/separador-v101/separador3.png"
- "/projects/separador-v101/separador4.png"
---

Desarrollo de un simulador de escritorio en tiempo real con estética industrial *Dark Mode* estilo Lab-Volt, diseñado como proyecto final del **Diplomado de Instrumentación Industrial y Petrolera**.

La aplicación modela el comportamiento dinámico de un **separador bifásico horizontal (`V-101`)** bajo nomenclatura **ISA-5.1**, integrando las cuatro variables fundamentales de proceso: flujo (`FT-101`), temperatura (`TT-101`), nivel (`LT-101`) y presión (`PT-101`).

### Enfoque Técnico
- **Arquitectura Desacoplada:** Separación estricta entre el motor físico (`modelo_fisico.py`), las constantes de proceso (`config.py`) y la interfaz gráfica (`interfaz.py`), ejecutándose a 5 Hz mediante `app.after` sin bloqueos ni *threading*.
- **Control Regulatorio y Seguridad:** Implementación de dos lazos **PI** (`LIC-101` y `PIC-101`) con *anti-windup* condicional y transferencia sin salto (*bumpless transfer*), anunciador de alarmas jerárquicas (`LL/L/H/HH`) y válvula de seguridad mecánica (`PSV-101`) con histéresis.
- **Validación y Distribución Multiplataforma:** Verificado con dos bancos de pruebas automatizados (16 escenarios que contrastan cálculos manuales contra la simulación) y empaquetado con **PyInstaller** en ejecutables independientes para **Windows** y **Ubuntu** disponibles en [GitHub Releases](https://github.com/luisjcm/separador-bifasico-v101/releases/latest).