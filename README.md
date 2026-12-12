<p align="center"><img src="img/logo.svg" width="96" alt="Logotipo de CuentaAlCien: un ticket con una pieza impresa por capas"></p>

<h1 align="center">CuentaAlCien</h1>
<p align="center"><b>Gramos, horas e insumos cuadrados al centavo.</b></p>

CuentaAlCien es una calculadora de código abierto para cotizar impresiones 3D sin perder dinero. Suma todo lo que cuesta una impresión (filamento, luz, insumos, desgaste de la impresora, equipo extra, riesgo de falla y tu trabajo) y te da un precio claro con un ticket listo para mandar a tu cliente.

Está pensada para quien apenas empieza a cobrar, para talleres pequeños que ya venden y para makers que quieren ver cada fórmula. Cada campo tiene una ayuda **?** que explica qué es, cómo calcularlo y un ejemplo con números.

> **Versión 0.0.0.** Proyecto en construcción, enfocado por ahora en impresoras Creality. Funciona sin internet y tus datos se quedan en tu computadora.

## Cómo iniciarla

Necesitas [Node.js](https://nodejs.org) 18 o más reciente (solo la primera vez). No hace falta instalar nada más.

| Sistema | Cómo iniciarla |
|---|---|
| Windows | Doble clic en `iniciar.vbs` (no abre ninguna ventana de terminal) |
| Mac / Linux | `./iniciar.sh` |
| Cualquiera | `npm start` o `node servidor.js` |

Se abre sola en tu navegador predeterminado en `http://localhost:3000`. Funciona en Chrome, Edge, Firefox, Safari y Opera.

**Se cierra sola.** Al cerrar la pestaña o el navegador, el programa se apaga a los pocos segundos. Recargar la página o tener varias pestañas abiertas no la cierra.

Detalles:

- Si el navegador se cierra de golpe, se apaga en unos 2 minutos y medio.
- Si vuelves a abrir `iniciar.vbs` con CuentaAlCien ya abierta, no se duplica: solo abre otra pestaña.
- Lo que hace el programa queda anotado en `datos/servidor.log`.
- Para que siga corriendo aunque cierres el navegador, usa `node servidor.js --no-cerrar`.

**Acceso directo en el escritorio (Windows):** clic derecho en `iniciar.vbs` → *Enviar a* → *Escritorio (crear acceso directo)*.

El servidor solo escucha en tu computadora (`127.0.0.1`); nadie más en tu red puede entrar.

CuentaAlCien empieza vacía. La primera vez, sigue la guía "Configura tu taller": tu perfil y el precio de la luz, tu impresora, tus filamentos y, si quieres, insumos y equipo extra.

### Sin servidor

También puedes abrir `index.html` con doble clic:

- **Chrome o Edge:** te pide elegir la carpeta del proyecto y guarda en `datos/` con tu permiso.
- **Otros navegadores:** guarda solo en el navegador. Usa **Perfil → Exportar e importar** para respaldar.

## Estructura

```
CuentaAlCien/
├── index.html              la página
├── css/
│   ├── estilos.css         estilos (modo claro y oscuro)
│   └── fuentes/            Sora e Inter (SIL Open Font License)
├── js/
│   ├── app.js              la aplicación
│   ├── validacion.js       reglas de validación (las usan la página y el servidor)
│   ├── tema.js             aplica el modo claro u oscuro al cargar
│   └── lib/jspdf.umd.min.js   jsPDF 2.5.1 (MIT), para el ticket en PDF
├── img/                    logotipo
├── docs/IDENTIDAD.md       guía de identidad del proyecto
├── servidor.js             servidor local sin dependencias; guarda en datos/
├── iniciar.vbs             inicio en Windows, sin ventana de terminal
├── iniciar.sh              inicio en Mac y Linux
├── package.json
├── LICENSE                 licencia MIT
└── datos/                  se crea solo; tus datos (no se sube a GitHub)
    ├── datos.json          perfiles, impresoras, filamentos, equipo, insumos e historial
    ├── datos.anterior.json versión previa, por si algo sale mal
    ├── servidor.log        registro del programa
    └── archivos/           tus .gcode y .3mf, una carpeta por cotización
```

Para respaldar o pasar tus datos a otra computadora, copia la carpeta `datos/`.

## Qué calcula

- **Filamento:** gramos × (1 + % de desperdicio) × precio por gramo.
- **Luz:** watts promedio × horas × $/kWh, de la impresora y del equipo extra usado.
- **Insumos:** los de cada impresión (por ejemplo, el alcohol isopropílico para la cama) y los de mantenimiento, repartidos entre las horas que hay entre un mantenimiento y otro.
- **Desgaste y refacciones:** un % de lo que pagaste por la impresora por cada 100 h de impresión.
- **Equipo extra:** secadora de filamento, sistema multimaterial y unidora de filamento (con sus tubos de unión).
- **Herramientas amortizadas:** trituradora, máquina de reciclaje, kits, minitaladro, lijas. Es un % de su precio por cada 100 h, y tú eliges cuáles se incluyen.
- **Riesgo de falla:** lo que en promedio se pierde por reimprimir.
- **Mano de obra y ganancia:** tarifa por hora y % de ganancia, configurados en el perfil.

También tiene perfiles con foto, inventario de insumos, avisos de mantenimiento preventivo, ticket para el cliente (PDF, imagen o texto) e historial con archivos .gcode y .3mf.

## Seguridad: ningún dato se usa sin revisarlo

CuentaAlCien sigue un enfoque *zero trust* con los datos: no confía en ninguna entrada, venga de donde venga. Todas las reglas están en un solo archivo, `js/validacion.js`, que usan tanto la página como el servidor.

- **Lo que escribes:** cada campo tiene su regla (números enteros o decimales, rango permitido, máximo de decimales, largo del texto, opciones de una lista). Si escribes letras en las horas, un número negativo o 75 minutos, el campo se marca en rojo con un mensaje que dice qué corregir, y ese valor no se guarda.
- **El cálculo:** mientras haya un dato con error, no se muestra el precio ni se puede guardar la cotización o generar el ticket, para que nunca mandes un precio mal calculado.
- **Lo que se carga:** `datos/datos.json` y los respaldos importados se revisan completos antes de usarse, aunque alguien los haya editado a mano. Los campos desconocidos se descartan; los valores no válidos se vacían y se avisa cuántos se corrigieron.
- **El servidor:** vuelve a revisar todo antes de escribir en disco y rechaza los datos con errores sin guardar nada. Solo acepta archivos de impresión (`.gcode`, `.gco`, `.bgcode`, `.3mf`, `.stl`) de hasta 2 GB, con nombres y rutas limpios. Solo escucha en tu computadora y rechaza peticiones de otras páginas web.
- **Lo que se muestra:** todo texto que capturas se muestra como texto, nunca como código, aunque escribas etiquetas HTML.

## Hoja de ruta

- Que todos los costos y la forma de cobrar queden convincentes antes de la versión 0.1.
- Más marcas de impresoras además de Creality.
- Versión para celular.

## Créditos

- Creado por **Alexis León** ([@troyeta05](https://github.com/troyeta05)).
- [jsPDF](https://github.com/parallax/jsPDF), licencia MIT.
- Tipografías [Sora](https://github.com/sora-xor/sora-font) e [Inter](https://github.com/rsms/inter), SIL Open Font License 1.1.

## Licencia

[MIT](LICENSE) © 2026 Alexis León (troyeta05). Puedes usar, modificar y compartir CuentaAlCien libremente; solo conserva el aviso de autoría.
