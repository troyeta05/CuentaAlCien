# Identidad de CuentaAlCien

Guía para que el proyecto se vea y suene igual en la app, el repositorio y cualquier material que se haga después.

## Nombre y eslogan

- **Nombre:** CuentaAlCien. Se escribe junto, con C, A y C mayúsculas. En rutas, paquetes y repositorios va en minúsculas: `cuentaalcien`.
- **Eslogan:** *Gramos, horas e insumos cuadrados al centavo.*
- **Descripción corta:** Calculadora de código abierto para cotizar impresiones 3D sin perder dinero.

## Para quién es

1. **Personas que apenas empiezan a cobrar** sus impresiones y no saben qué incluir.
2. **Talleres pequeños que ya venden** y necesitan cotizar rápido y mandar tickets.
3. **Makers avanzados** que quieren ver y ajustar cada fórmula.
4. **La comunidad de código abierto** que quiera mejorarlo o adaptarlo.

## Personalidad y tono

Profesional y clara, con precisión técnica. El objetivo es que quien vende impresión 3D no pierda dinero y pueda mostrar a su cliente un precio que se entiende.

- Frases cortas y directas. Primero qué es, luego cómo se calcula.
- Las fórmulas se muestran tal cual (`% = 10,000 ÷ horas`) y siempre con un ejemplo con números.
- Sin regionalismos en la interfaz; el nombre ya da la cercanía.
- No se inventan cifras “típicas”: se enseña a calcular el número propio.
- Español de México; montos en pesos por defecto.

Ejemplo de ayuda bien escrita:

> **Desgaste.** Cuánto “cobras” por usar tu impresora, para recuperar lo que pagaste.
> % = 10,000 ÷ horas en que quieres recuperarla.
> Ejemplo: 3,600 h → 2.8 %.

## Logotipo

Un **ticket de cotización con una pieza impresa por capas**: el ticket representa la cuenta clara, y las capas, la impresión 3D. Las muescas laterales lo identifican como ticket; los renglones de arriba son el texto de la cuenta.

| Archivo | Uso |
|---|---|
| `img/logo.svg` | Sobre fondos claros, favicon y README |
| `img/logo-oscuro.svg` | Sobre fondos oscuros |

- Dentro de la app, el logotipo toma el color de acento del usuario en las capas.
- Tamaño mínimo: 16 px.
- Deja alrededor un espacio libre de al menos un cuarto de su ancho.
- No lo deformes, rotes ni le agregues sombras o contornos.

## Color

La marca no fija un solo color: **cada usuario elige su color de acento** en Perfil, para que la app se sienta suya.

| Uso | Claro | Oscuro |
|---|---|---|
| Fondo | `#f6f6f3` | `#111315` |
| Paneles | `#ffffff` | `#1a1d21` |
| Texto | `#16181b` | `#eef0f2` |
| Texto secundario | `#5b626a` | `#a0a8b0` |
| Líneas | `#e0e0d8` | `#2d3238` |
| Cama (dorado PEI) | `#c69c45` | `#a9853a` |

- **Acento por defecto:** naranja filamento `#ff5a36`. Es el que usa el logotipo fuera de la app.
- **Colores de los costos**, en la gráfica por capas: `#ff5a36` filamento, `#ffb000` luz, `#1f7ae0` insumos, `#1fae6b` desgaste y refacciones, `#8b5cf6` equipo extra, `#e0459b` herramientas, `#14b8c4` riesgo de falla, `#8a8f96` mano de obra, `#a3662b` extras.

## Tipografía

Las dos van incluidas en el proyecto (`css/fuentes/`), así que se ven igual sin internet. Licencia SIL Open Font License 1.1.

- **Sora** 600 y 700: nombre, títulos y cifras grandes.
- **Inter** 400, 500 y 600: textos, etiquetas y tablas.

## Ticket para clientes

- Lo principal es el taller del usuario: su nombre, foto, contacto y nota.
- Al pie puede llevar la firma discreta *“Cotizado con CuentaAlCien”*. Cada usuario decide si la muestra (Perfil → Ticket).
- El ticket muestra solo cuatro conceptos: filamento, costos de impresión, mano de obra y total. La ganancia va repartida dentro de ellos.

## Versiones

- **0.0.0:** la versión actual. Proyecto en construcción, enfocado en Creality.
- Se pasa a **0.1** cuando la forma de cobrar y todos los costos sean convincentes.

## Autoría y licencia

Creado por **Alexis León** ([@troyeta05](https://github.com/troyeta05)). Código bajo licencia **MIT**.
