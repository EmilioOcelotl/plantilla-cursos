---
# ─────────────────────────────────────────────────────────────
#  PLANTILLA DE CURSO — llena estos campos y borra los ejemplos.
#  Todo lo que ve el alumno sale de aquí. Las líneas con # son
#  comentarios: el motor las ignora.
# ─────────────────────────────────────────────────────────────

# 1 · IDENTIDAD
universidad: "Nombre de la universidad"
programa: "Carrera o programa"
titulo: "Título del curso"
edicion: "2027-I"                  # semestre / año
imparte: "Quién imparte"
grupos: ["Grupo A", "Grupo B"]     # se listan como nota; comparten calendario

# Texto de portada (opcional)
intro: "Una o dos frases que describan el curso."
caption: "Frase corta bajo el diagrama (opcional)."

# 2 · CALENDARIO — el motor calcula la fecha de cada sesión
calendario:
  inicio: 2027-01-19               # cualquier fecha; la 1ª sesión será el primer día de clase a partir de aquí
  dias: [martes]                   # día(s) de clase: [lunes, miercoles] para dos por semana
  festivos: [2027-03-16]           # fechas sueltas sin clase (empujan el calendario)
  descansos:                       # rangos de vacaciones (una o dos semanas)
    - {de: 2027-03-23, a: 2027-03-27, etiqueta: "Semana de receso"}
  # Si borras el bloque 'calendario', el sitio funciona igual pero sin fechas.

# 3 · ESTRUCTURA — define la forma (diamantes) y las entregas
estructura:
  iteraciones:
    - {nombre: "Ensayo del método", sesiones: [1, 8],  nota: "Nota opcional."}
    - {nombre: "Proyecto iterado",  sesiones: [9, 16], nota: "Nota opcional."}
  entregas:                          # peso: % de la calificación (opcional)
    - {sesion: 8,  etiqueta: "Parcial", peso: 40}
    - {sesion: 16, etiqueta: "Final",   peso: 60}
  # Con 'peso', el % aparece en la cinta, en la tarjeta de la entrega y en el
  # colofón —que además te dice cuánto suman—. Sin 'peso' nada de eso se dibuja.

# 4 · SESIONES — una por línea. El número de sesiones define la duración.
sesiones:
  - {n: 1,  titulo: "Título de la sesión", tool: "Herramienta", desc: "Qué se hace en esta sesión."}
  - {n: 2,  titulo: "…", tool: "…", desc: "…"}
  # … agrega tantas como necesites (normalmente 16)

# 5 · COLOFÓN — columnas de pie de página (opcional)
colofon:
  - {titulo: "Herramientas", texto: "…"}
  - {titulo: "Notas",        texto: "…"}
---

<!-- Espacio libre. El motor v1 sólo usa el frontmatter de arriba. -->
