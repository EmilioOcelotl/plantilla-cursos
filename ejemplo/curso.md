---
universidad: "Universidad"
programa: "Programa / Carrera"
titulo: "Nombre del Taller / Seminario"
edicion: "Ciclo / Semestre / Edición"
imparte: "Nombre del docente"
grupos: ["Grupo único"]

intro: |
  Este taller propone un recorrido práctico por el hacer, el pensar y el decidir.
  No parte de una técnica ni de un medio fijo, sino de una pregunta abierta que cada participante
  transforma en proyecto. A lo largo de las sesiones se transita por fases de apertura,
  enfoque, prototipado y cierre: un ciclo que se repite dos veces con distinta profundidad.

  El método combina momentos de ideación rápida, revisión crítica y construcción tangible.
  Se prioriza el proceso sobre el producto, y la iteración sobre la primera idea.
  Cada entrega es un hito que no certifica un resultado, sino una postura frente al problema.

caption: "La exploración ensancha el trazo; la decisión lo cierra. Las entregas marcan los momentos donde el camino se vuelve firme."

calendario:
  inicio: 2027-01-19        # primer martes del curso
  dias: [martes]
  festivos: [2027-02-16]    # día sin clase — martes de carnaval
  descansos:
    - {de: 2027-03-23, a: 2027-03-27, etiqueta: "Semana de descanso"}

estructura:
  iteraciones:
    - {nombre: "Primera parte", sesiones: [1, 8],  nota: "Apertura, exploración y primer cierre."}
    - {nombre: "Segunda parte",  sesiones: [9, 16], nota: "Profundización, ajuste y culminación."}
  entregas:
    - {sesion: 8,  etiqueta: "Entrega intermedia"}
    - {sesion: 16, etiqueta: "Entrega finalll"}

sesiones:
  - {n: 1,  titulo: "Arranque y encuadre",        tool: "Presentación",          desc: "Presentación del curso, del método y de los participantes. Acuerdos iniciales."}
  - {n: 2,  titulo: "Abrir el campo",             tool: "Herramienta A",          desc: "Primeros ejercicios de exploración libre. Se busca ampliar el abanico de posibilidades."}
  - {n: 3,  titulo: "Formular la pregunta",       tool: "Herramienta B",          desc: "De la intuición a una pregunta concreta. Se afina el foco."}
  - {n: 4,  titulo: "Primer prototipo ligero",    tool: "Herramienta C",          desc: "Construcción rápida de un primer artefacto que responda a la pregunta."}
  - {n: 5,  titulo: "Revisión colectiva",         tool: "Discusión",              desc: "Retroalimentación cruzada. Se identifican fortalezas y puntos ciegos."}
  - {n: 6,  titulo: "Iterar y profundizar",       tool: "Herramienta elegida",    desc: "Segunda versión del prototipo, incorporando la retroalimentación."}
  - {n: 7,  titulo: "Ajustes y acabados",         tool: "Herramienta elegida",    desc: "Pulido de la pieza. Preparación para la entrega intermedia."}
  - {n: 8,  titulo: "Entrega intermedia",         tool: "—",                      desc: "Presentación del avance. Retroalimentación del grupo y del docente."}
  - {n: 9,  titulo: "Reapertura",                 tool: "Referencias",            desc: "Se retoma el proyecto con una mirada crítica. Se plantea el salto cualitativo."}
  - {n: 10, titulo: "Ampliar el referente",       tool: "Herramienta D (demo)",   desc: "Introducción a una nueva herramienta o enfoque como expansión."}
  - {n: 11, titulo: "Redefinir el alcance",       tool: "Herramienta elegida",    desc: "Se ajusta la ambición del proyecto a partir de la experiencia previa."}
  - {n: 12, titulo: "Resolver riesgos",           tool: "Herramienta elegida",    desc: "Ataque a los puntos técnicos o conceptuales más difíciles."}
  - {n: 13, titulo: "Construcción final",         tool: "Herramienta elegida",    desc: "Desarrollo de la versión final del proyecto. Integración de todas las capas."}
  - {n: 14, titulo: "Pruebas y afinación",        tool: "Herramienta elegida",    desc: "Ajustes finos. Preparación de la documentación o montaje."}
  - {n: 15, titulo: "Montaje y ensayo",           tool: "En sitio",               desc: "Preparación de la presentación o instalación final."}
  - {n: 16, titulo: "Entrega final",              tool: "—",                      desc: "Presentación del proyecto completo. Cierre del taller."}

colofon:
  - {titulo: "Herramientas", texto: "Se parte de un conjunto base de herramientas comunes; cada participante puede incorporar otras según las necesidades de su proyecto. El foco está en la lógica de construcción, no en el dominio de una herramienta en particular."}
  - {titulo: "Adaptabilidad", texto: "El método es el mismo para todos, pero el aterrizaje es distinto según cada disciplina: puede ser un objeto, una interfaz, una instalación, una pieza audiovisual o un sistema. Lo que importa es la coherencia entre pregunta, proceso y resultado."}
---

<!-- Espacio libre para prosa larga si algún día la quieres: criterios de
     evaluación, plantilla de proyecto, recursos por sesión, etc.
     (De momento el motor v1 sólo usa el frontmatter de arriba.) -->