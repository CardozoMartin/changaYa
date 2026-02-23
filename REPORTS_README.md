# Sistema de Reportes - ChangaYA

## 📋 Descripción

Sistema completo de reportes para trabajos y usuarios implementado en ChangaYA. Permite a los usuarios reportar trabajos o empleadores por diversos motivos, ayudando a mantener la calidad y seguridad de la plataforma.

## 🎯 Características Implementadas

### Backend (Ya configurado)

- ✅ Modelo de reportes con validaciones
- ✅ Controladores para CRUD de reportes
- ✅ Endpoints de API configurados
- ✅ Verificación de permisos para reportar
- ✅ Sistema de estadísticas de reportes

### Frontend (Implementado)

#### 1. **Tipos e Interfaces** (`app/types/IReportData.types.ts`)

- Tipos para categorías de reportes
- Interfaces para crear reportes
- Tipos de respuesta del servidor

#### 2. **Servicios de API** (`services/reports/apiReports.ts`)

- `createReportFn`: Crear nuevo reporte
- `canReportUserFn`: Verificar si puede reportar
- `getReportsByUserIdFn`: Obtener reportes recibidos
- `getReportsCreatedByUserFn`: Obtener reportes creados
- `getUserReportStatsFn`: Obtener estadísticas
- `getReportsByWorkIdFn`: Obtener reportes por trabajo

#### 3. **Hooks** (`hooks/useReports.ts`)

- `useCreateReport`: Hook para crear reportes
- `useCanReportUser`: Verificar permisos
- `useReportsByUserId`: Obtener reportes recibidos
- `useReportsCreatedByUser`: Obtener reportes creados
- `useUserReportStats`: Obtener estadísticas
- `useReportsByWorkId`: Reportes por trabajo

#### 4. **Componentes**

##### Modal de Reportes (`components/Reports/ReportModal.tsx`)

- Modal con dos pasos:
  1. Selección de categoría
  2. Descripción detallada
- Categorías disponibles:
  - No se presentó
  - Comportamiento no profesional
  - Trabajo inseguro
  - Acoso o abuso
  - Fraude o estafa
  - Mala calidad
  - Problema de pago
  - Otro
- Validaciones de formulario
- Diseño consistente con la app
- Animaciones suaves

#### 5. **Integraciones UI**

##### a) WorkCard (`components/Opportunities/WorkCard.tsx`)

- **Botón de reporte** en la esquina superior izquierda
- Icono de bandera roja
- Abre modal al presionar
- Envía información del trabajo y empleador

##### b) WorkDetailScreen (`app/(tabs)/WorkDetailScreen.tsx`)

- **Botón de reporte** en el header
- Ubicado junto al botón de bookmark
- Icono de bandera en color rojo
- Contexto completo del trabajo

##### c) WorkerProfileScreen (`app/(tabs)/Workerprofilescreen.tsx`)

- **Botón de reporte** en la navegación superior
- Permite reportar directamente al trabajador
- Accesible desde el perfil del usuario

## 🎨 Diseño y UX

### Paleta de Colores

- Botón de reporte: `#DC2626` (rojo)
- Fondo del modal: `#FFFFFF`
- Categorías seleccionadas: `#EFF6FF`
- Bordes: `#E5E7EB`
- Advertencias: `#FEF3C7`

### Iconos (Ionicons)

- Botón principal: `flag-outline`
- Categorías: Iconos específicos por tipo
- Envío: `flag` (sólido)

### Interacciones

- Animaciones suaves con `Animated`
- Estados de carga con `ActivityIndicator`
- Validaciones en tiempo real
- Alertas de confirmación
- Feedback visual inmediato

## 📦 Estructura de Archivos

```
changaYa/
├── app/
│   ├── types/
│   │   └── IReportData.types.ts          # ✨ NUEVO
│   └── (tabs)/
│       ├── WorkDetailScreen.tsx          # ✏️ MODIFICADO
│       └── Workerprofilescreen.tsx       # ✏️ MODIFICADO
├── components/
│   ├── Opportunities/
│   │   └── WorkCard.tsx                  # ✏️ MODIFICADO
│   └── Reports/
│       └── ReportModal.tsx               # ✨ NUEVO
├── hooks/
│   └── useReports.ts                     # ✨ NUEVO
└── services/
    └── reports/
        └── apiReports.ts                 # ✨ NUEVO
```

## 🚀 Uso

### Reportar desde una tarjeta de trabajo

```tsx
// El botón ya está integrado en WorkCard
// Los usuarios solo necesitan presionar el icono de bandera
```

### Reportar desde los detalles del trabajo

```tsx
// Header con botón de reporte
// Presionar el icono abre el modal con contexto del trabajo
```

### Reportar desde el perfil de un trabajador

```tsx
// Navegación con botón de reporte
// Permite reportar directamente al usuario
```

## 🔒 Validaciones

1. **Categoría requerida**: Debe seleccionar una categoría
2. **Razón requerida**: Debe proporcionar una descripción
3. **Mínimo de caracteres**: Al menos 10 caracteres en la descripción
4. **Máximo de caracteres**: Hasta 1000 caracteres
5. **Advertencia**: Los reportes falsos pueden resultar en suspensión

## 📊 Flujo de Datos

```
Usuario → Presiona botón de reporte
       → Abre ReportModal
       → Selecciona categoría
       → Escribe razón
       → Envía reporte
       → useCreateReport (hook)
       → createReportFn (API)
       → Backend procesa
       → Respuesta al usuario
       → Actualiza cache (React Query)
       → Cierra modal
       → Muestra confirmación
```

## 🎯 Endpoints Backend Utilizados

- `POST /reports/` - Crear reporte
- `GET /reports/can-report/:userId` - Verificar permisos
- `GET /reports/user/:userId/stats` - Estadísticas
- `GET /reports/user/:userId/received` - Reportes recibidos
- `GET /reports/user/:userId/created` - Reportes creados
- `GET /reports/work/:workId` - Reportes por trabajo

## ✅ Checklist de Implementación

- [x] Backend configurado
- [x] Tipos e interfaces creados
- [x] Servicios de API implementados
- [x] Hooks de React Query creados
- [x] Modal de reportes diseñado
- [x] Integración en WorkCard
- [x] Integración en WorkDetailScreen
- [x] Integración en WorkerProfileScreen
- [x] Validaciones implementadas
- [x] Manejo de errores
- [x] Feedback al usuario
- [x] Sin errores de compilación

## 🎨 Capturas de Concepto

### WorkCard

```
┌─────────────────────────┐
│ 🚩  [Imagen del trabajo]│
│    NUEVA               │
├─────────────────────────┤
│ Título del Trabajo      │
│ Descripción...          │
│ 📍 Ubicación  💰 Pago  │
│ ───────────────────────│
│ 👤 Empleador  ⭐⭐⭐⭐⭐ │
└─────────────────────────┘
```

### Modal de Reportes

```
┌───────────────────────────┐
│ ← Reportar Usuario     ✕ │
├───────────────────────────┤
│ Reportando a: Juan Pérez  │
│ Trabajo: Plomería         │
├───────────────────────────┤
│ Selecciona la categoría:  │
│                           │
│ 🚫 No se presentó        │
│ ⚠️  Comportamiento...     │
│ 🛡️  Trabajo inseguro     │
│ 🚨 Acoso o abuso         │
│ 🚫 Fraude o estafa       │
│ 👎 Mala calidad          │
│ 💳 Problema de pago      │
│ ⋯  Otro                   │
└───────────────────────────┘
```

## 🔮 Futuras Mejoras Posibles

- [ ] Subir evidencias (imágenes)
- [ ] Notificaciones de estado del reporte
- [ ] Panel de administración para revisar reportes
- [ ] Sistema de apelaciones
- [ ] Historial de reportes en el perfil
- [ ] Reportes anónimos opcionales
- [ ] Filtros y búsqueda de reportes

## 🤝 Contribución

El sistema está completamente integrado y listo para usar. Mantén la consistencia del diseño al agregar nuevas funcionalidades relacionadas.

---

**Versión**: 1.0.0
**Fecha**: Febrero 2026
**Estado**: ✅ Completado y Funcional
