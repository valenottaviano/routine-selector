# Documentación Técnica: Gym Routine Selector

Este documento detalla el funcionamiento interno del algoritmo de selección de rutinas y el flujo de usuario de la aplicación.

## 1. Flujo del Usuario (User Flow)

La aplicación guía al usuario a través de un proceso de tres fases principales:

### Fase 1: Onboarding (Recopilación de Datos)

El usuario completa un formulario tipo "wizard" de 4 pasos para construir su perfil (`UserProfile`).

1.  **Biometrics (Biometría)**:
    - Edad, Género, Peso (kg), Altura (cm).
2.  **Goals & Experience (Objetivos y Experiencia)**:
    - Objetivo principal (Fuerza, Hipertrofia, Resistencia, Pérdida de Peso, Fitness General).
    - Nivel de experiencia (Principiante, Intermedio, Avanzado).
3.  **Logistics (Logística)**:
    - Días disponibles por semana.
    - Equipamiento disponible (Peso corporal, Solo mancuernas, Gimnasio completo).
    - Duración preferida de la sesión (minutos).
4.  **Health (Salud)**:
    - Selección de lesiones existentes (Rodillas, Hombros, Espalda, Ninguna).

### Fase 2: Ponderación (Sidebar)

Una vez (o mientras) se generan los resultados, el usuario puede ajustar la importancia de cada factor mediante una barra lateral con sliders.

- **Biometrics Weight**: 0x - 3x
- **Goals Weight**: 0x - 3x
- **Logistics Weight**: 0x - 3x
- **Health Weight**: 0x - 3x

### Fase 3: Resultados y Análisis

El sistema muestra la rutina con mayor puntuación y un desglose detallado ("Decision Analysis") de cómo se llegó a esa conclusión, mostrando paso a paso qué rutinas fueron descartadas o penalizadas.

---

## 2. Lógica de Puntuación (Scoring Algorithm)

El algoritmo (`calculateBestRoutine`) evalúa cada una de las 50 rutinas disponibles frente al perfil del usuario. La puntuación base es 0. El proceso se divide en 4 etapas secuenciales.

### Fórmula General

$$ Puntuación Final = \sum (Delta \times Peso\_{categoría}) $$

### Etapa 1: Biometrics (Biometría)

Evalúa la seguridad y adecuación física básica.

- **BMI Safety**: Si BMI > 30 y la rutina es de alta intensidad (>8/10) → **-10 puntos** (Riesgo de seguridad).
- **BMI Optimization**: Si BMI > 25 y el objetivo es pérdida de peso → **+10 puntos** (Sinergia).
- **Age Safety**: Si Edad > 50 y alta intensidad → **-20 puntos**.
- **Age Requirements**:
  - Si usuario < edad mínima de la rutina → **-50 puntos**.
  - Si usuario > edad máxima de la rutina → **-50 puntos**.
- **Gender Target**: Si la rutina tiene un público objetivo específico y no coincide → **-30 puntos**.
- **Weight Requirements**: Si el usuario está fuera del rango de peso recomendado → **-20 puntos**.

### Etapa 2: Goals & Experience (Objetivos y Experiencia)

Evalúa la alineación con los deseos del usuario.

- **Goal Match**: Si la rutina coincide con el objetivo del usuario → **+50 puntos**.
- **Experience Match**:
  - Coincidencia exacta → **+30 puntos**.
  - Usuario sobrecualificado (ej. Avanzado haciendo rutina Intermedia) → **+10 puntos**.
  - Usuario infracualificado (ej. Principiante haciendo rutina Avanzada) → **-50 puntos** (Penalización fuerte para evitar frustración/lesiones).

### Etapa 3: Logistics (Logística)

Evalúa la viabilidad práctica.

- **Days Check**:
  - Si la rutina requiere más días de los disponibles → **-100 puntos** (Bloqueante).
  - Si encaja en el horario → **+20 puntos**.
- **Equipment Match**:
  - Si el usuario tiene el equipo necesario (o superior) → **+20 puntos**.
  - Si falta equipo → **-200 puntos** (Bloqueante severo).
- **Duration Match**:
  - Diferencia < 15 min → **+15 puntos**.
  - Diferencia < 30 min → **+5 puntos**.
  - Diferencia > 30 min → **-10 puntos**.

### Etapa 4: Health (Salud)

Evalúa riesgos específicos de lesiones.

- **General Injury Risk**: Si hay lesiones y la rutina es de alta intensidad → **-30 puntos**.
- **Specific Conflicts**:
  - Lesión de Rodilla + Rutina de Piernas/Sentadillas → **-20 puntos**.
  - Lesión de Hombro + Rutina de Empuje/Hombros → **-20 puntos**.
  - Lesión de Espalda + Rutina de Peso Muerto/Fuerza → **-20 puntos**.

---

## 3. Interpretación de Resultados

El sistema ordena las rutinas de mayor a menor puntuación.

- **Puntuación Positiva Alta**: "Match" ideal.
- **Puntuación Negativa**: La rutina fue penalizada severamente por falta de equipo, tiempo o riesgo de seguridad.

El componente `ResultsView` visualiza este proceso como un "embudo", mostrando cuántas rutinas sobrevivieron con una puntuación "viable" después de cada etapa.
