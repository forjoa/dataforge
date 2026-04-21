# TODO — DataForge

> Última actualización: 2026-04-20
> Fase actual: MVP v0.1 → patch v0.1.1

## EN PROGRESO
(vacío — ver CHANGELOG.md para trabajo reciente completado)

## PENDIENTE — MVP (v0.1)
- [x] Setup inicial: Next.js 15 + shadcn + fuentes + tema B&W
- [x] Layout base: sidebar de navegación + área principal
- [x] Página: listado de ejercicios con filtros por dataset/categoría/dificultad
- [x] Componente: ExerciseCard con dataset vinculado, título, dificultad, tags
- [x] Página: playground — split view (enunciado izquierda, editor derecha)
- [x] Componente: CodeEditor (Monaco Editor integrado, tema B&W custom)
- [x] Componente: DatasetPreview — tabla scrollable con primeras N filas del dataset
- [x] Data layer: ejercicios en JSON estático local (sin DB)
- [x] Data layer: datasets descargables desde HuggingFace Datasets API (client-side)
- [x] Estado global: ejercicio seleccionado, dataset activo
- [x] Responsive: funcional en tablet (playground colapsa a tabs en mobile)
- [x] Verification panel: test cases with expected outputs per exercise task

## PENDIENTE — v0.2
- [ ] Sistema de filtros avanzados (multi-tag, rango de dificultad, tamaño de dataset)
- [ ] Búsqueda full-text sobre títulos y descripciones de ejercicios
- [ ] Persistencia local: progreso guardado en localStorage
- [ ] Output panel: resultado de ejecución de código (sandboxed via iframe o WebAssembly)
- [ ] Soporte Python en browser via Pyodide
- [ ] Soporte SQL via sql.js
- [ ] Dataset inspector: estadísticas básicas (tipos de columna, nulos, distribuciones)
- [ ] Modo oscuro (negro sobre negro con variaciones)

## PENDIENTE — v0.3
- [ ] Colecciones de ejercicios (agrupadas por tema: EDA, cleaning, ML basics, etc.)
- [ ] Sistema de hints por ejercicio (revelado progresivo)
- [ ] Export de solución como .py / .ipynb / .sql
- [ ] Integración Kaggle API (descarga de datasets autenticada, requiere key del usuario)
- [ ] Vista de dataset completo con paginación client-side
- [ ] Comparador de datasets (side-by-side metadata)

## PENDIENTE — v0.4
- [ ] Contribución de ejercicios vía PR (formato JSON documentado)
- [ ] CLI para añadir ejercicios localmente y testearlos
- [ ] Sistema de tags comunitario
- [ ] Internacionalización (i18n): EN + ES como idiomas base
- [ ] Generación de ejercicios con IA (prompt → ejercicio estructurado)
- [ ] Evaluación de soluciones con IA (feedback sin revelar solución)

## PENDIENTE — v1.0
- [ ] Backend opcional (opt-in): autenticación, progreso en nube, leaderboard
- [ ] API pública para consumir ejercicios desde otras plataformas
- [ ] Soporte R via WebR
- [ ] Soporte Julia (investigar viabilidad en browser)
- [ ] Notebooks exportables compatibles con Jupyter
- [ ] Docker image para uso offline/self-hosted completo
- [ ] Dataset upload propio (CSV, Parquet, JSON)
- [ ] Multi-tenant: instancias privadas para bootcamps/universidades

## DESCARTADO / EN REVISIÓN
(vacío — se mueve aquí lo que se decide no implementar con justificación)
