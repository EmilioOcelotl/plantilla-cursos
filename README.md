# plantilla-curso

Plantilla para publicar el sitio público de un curso: un mapa del semestre
con la metodología de **doble diamante** (dos iteraciones que se abren y se
cierran), las sesiones y sus fechas, y las entregas parcial y final.

El diagrama comunica el método **sólo por la forma** —los tramos se ensanchan
al explorar y se afinan al decidir— sin nombrar las fases.

## Idea

Se separan dos cosas:

- **El motor** (`motor/v1/`) — genérico, no sabe de ningún curso. Dibuja el
  diagrama y las tarjetas, calcula las fechas. Se escribe una vez y vive aquí.
- **La config de cada curso** — un solo archivo Markdown (`curso.md`) que tú
  llenas. Vive en el repo del curso, no aquí.

Un curso = un repo propio, diminuto, que **consume el motor de este repo**.
Así, mejorar el motor mejora todos los cursos a la vez.

## Crear un curso nuevo

1. Crea un repo nuevo para el curso (p. ej. `codigo-creativo-2027`).
2. Copia dentro los dos archivos de `docs/`: `index.html` y `curso.md`.
3. En `index.html`, apunta el motor al Pages de **este** repo, fijando la
   versión (para no romperte si el motor cambia en el futuro):

   ```html
   <link rel="stylesheet"
         href="https://TU-USUARIO.github.io/plantilla-curso/motor/v1/styles.css" />
   <script src="https://TU-USUARIO.github.io/plantilla-curso/motor/v1/app.js"></script>
   ```

4. Llena `curso.md`. Usa [`plantilla.md`](plantilla.md) como guía de campos.
5. Crea un archivo vacío llamado **`.nojekyll`** junto al `index.html`. Sin él,
   GitHub Pages pasa el sitio por Jekyll, que **convierte a HTML cualquier `.md`
   con frontmatter**: tu `curso.md` deja de existir como tal y el motor recibe
   un 404. Es el único paso que no se nota en local, porque un servidor
   estático sirve el `.md` tal cual.
6. Activa **GitHub Pages** en el repo del curso (rama `main`, carpeta raíz).

Un semestre nuevo del mismo curso = cambias las 4 líneas del `calendario` y
listo; todas las fechas se recalculan.

## Varios grupos, un solo repo

Si das la misma clase a varios grupos, no dupliques el repo: llena
`grupos: ["Grupo A", "Grupo B"]`. El contenido y el calendario se comparten;
los grupos se listan como nota.

## El `curso.md`

Todo el contenido va en el frontmatter (`--- … ---`). Ver
[`plantilla.md`](plantilla.md) para la lista completa de campos y
[`docs/curso.md`](docs/curso.md) para un curso lleno de verdad.

Lo esencial:

- **Duración**: sale sola del número de `sesiones` (normalmente 16).
- **Forma**: sale de `estructura.iteraciones` + `estructura.entregas`.
- **Fechas**: `calendario` da `inicio`, `dias`, `festivos` y `descansos`; el
  motor asigna la fecha real a cada sesión saltando festivos y vacaciones,
  marca la sesión de **hoy** y calcula el avance del semestre en la portada.
- **Ponderación**: `peso` en cada entrega (opcional) publica el % en la cinta,
  en la tarjeta de la entrega y en el colofón, que además indica cuánto suman.

El sitio también está pensado para el papel: `Ctrl/Cmd + P` da el programa como
documento en blanco y negro, sin retícula ni tarjetas en negro, con las
tarjetas sin partirse entre páginas y la URL del sitio en el pie.

## Versiones del motor

El motor está versionado en carpetas (`motor/v1/`, luego `motor/v2/`…). Un
curso fija su versión en las rutas del `index.html`. Un cambio compatible se
publica en la misma versión y llega a todos los cursos; un cambio que rompe
va a una versión nueva y los cursos viejos siguen intactos hasta que decidas
subirlos.

## Desarrollo local

```bash
python3 -m http.server 8000
# abre http://localhost:8000/docs/
```

Es un sitio estático: no hay build. El motor lee el `.md` en el navegador.
