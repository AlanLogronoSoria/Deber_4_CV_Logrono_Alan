---
name: fix-node-process
description: Detect and fix TypeScript "Cannot find name 'process'" errors in Expo / React Native TypeScript projects by adding Node type definitions or providing a minimal declaration file.
user-invocable: true
argument-hint: Optional: specify `packageManager` (npm|yarn|pnpm) to control install commands
---
SKILL: Diseño UI/UX Institucional EPN para CV Creator
Contexto
Aplica estas reglas ÚNICAMENTE al diseñar, modificar o refactorizar la interfaz de usuario (UI) y la experiencia de usuario (UX) de la aplicación CV Creator. El objetivo es proyectar una imagen profesional, académica y alineada con la identidad visual de la Escuela Politécnica Nacional.

Mejores Prácticas de Implementación
Paleta de Colores Institucional:

Color Primario (Azul EPN): #00205B. Debe usarse en encabezados (Stack.Screen), botones de acción principal y títulos de sección.

Color Secundario (Rojo EPN): #C8102E. Reservado exclusivamente para estados de error, validaciones negativas de react-hook-form o botones de eliminación/cancelación.

Colores de Soporte:

Fondo de pantalla: #F5F7FA (Gris claro azulado) para reducir la fatiga visual.

Superficies (Cards/Inputs): #FFFFFF (Blanco puro) para resaltar sobre el fondo.

Texto Principal: #2C3E50 (Gris oscuro) para garantizar legibilidad.

Jerarquía Visual y Tipografía:

Los títulos de los formularios deben tener un peso de fuente bold y utilizar el azul institucional.

Los placeholders de los campos de entrada deben usar #7F8C8D para diferenciarse claramente del texto ingresado por el usuario.

El espaciado (padding/margin) debe ser consistente (base 8px o 16px) para mantener un diseño limpio y "aireado".

Componentes de Formulario:

Validación en tiempo real: Cuando un campo falle la validación, el borde del componente InputField debe cambiar al rojo institucional y mostrar el mensaje de error inmediatamente debajo.

Selectores de Fecha (DatePicker): Utilizar botones con estilo de "caja de entrada" para disparar el selector, mostrando la fecha seleccionada en un formato legible (ej. DD / MM / YYYY).

Implementación Técnica
Global Layout: El archivo app/_layout.tsx debe configurar el headerStyle con el fondo #00205B y el headerTintColor en blanco.

Botones: Los componentes NavigationButton deben tener una elevación sutil (elevation en Android y shadow en iOS) para indicar interactividad.

Inputs: Los campos de texto deben incluir un borderRadius de 8px para suavizar la estética industrial de la aplicación.

Testing
Contraste: Al generar o modificar componentes, verifica siempre que el contraste entre el texto y el fondo cumpla con los estándares de accesibilidad (WCAG) para entornos académicos.

Consistencia: Asegúrate de que el diseño se mantenga uniforme tanto en la pantalla de "Información Personal" como en las de "Experiencia" y "Educación".

Simulación de Errores: Al probar la UI, dispara intencionalmente las validaciones de react-hook-form para confirmar que el color rojo institucional (#C8102E) se aplica correctamente a los bordes y textos de alerta.