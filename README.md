# WalletTrack

Aplicación móvil de gestión de gastos personales construida con Expo (React Native). Permite registrar ingresos y gastos, gestionar presupuestos por categoría, visualizar estadísticas y exportar reportes en PDF.

---

## Tabla de contenidos

1. [Stack tecnológico](#1-stack-tecnológico)
2. [Estructura del proyecto](#2-estructura-del-proyecto)
3. [Arquitectura y flujo de datos](#3-arquitectura-y-flujo-de-datos)
4. [Configuración del entorno](#4-configuración-del-entorno)
5. [Instalación y ejecución](#5-instalación-y-ejecución)
6. [Base de datos (Firestore)](#6-base-de-datos-firestore)
7. [Pantallas y funcionalidades](#7-pantallas-y-funcionalidades)
8. [Sistema de navegación](#8-sistema-de-navegación)
9. [Estado global (Zustand)](#9-estado-global-zustand)
10. [Servicios Firebase](#10-servicios-firebase)
11. [Tipos de datos](#11-tipos-de-datos)
12. [Sistema de temas](#12-sistema-de-temas)
13. [Build y despliegue](#13-build-y-despliegue)

---

## 1. Stack tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| Expo SDK | ~55.0.8 | Plataforma de desarrollo |
| React Native | 0.83.2 | Framework UI |
| React | 19.2.0 | Librería base |
| TypeScript | ~5.9.2 | Tipado estático |
| Firebase | ^12.11.0 | Auth + Firestore |
| Zustand | ^5.0.12 | Estado global |
| React Navigation | ^7.x | Navegación |
| Victory Native | 36.6.2 | Gráficos |
| Expo Router | — | No usado (usa React Navigation) |

---

## 2. Estructura del proyecto

```
WalletTrack/
├── App.tsx                          # Punto de entrada — SafeAreaProvider + AppNavigator
├── index.ts                         # Registro del componente raíz con Expo
├── app.json                         # Configuración Expo (nombre, bundle ID, plugins)
├── eas.json                         # Configuración builds EAS (dev, preview, prod)
├── tsconfig.json                    # Configuración TypeScript
├── package.json                     # Dependencias
├── assets/                          # Íconos y splash screen
└── src/
    ├── config/
    │   └── firebase.ts              # Inicialización Firebase (auth + db)
    ├── navigation/
    │   ├── AppNavigator.tsx         # Stack raíz — auth vs. main
    │   └── MainTabNavigator.tsx     # Bottom tabs (4 pestañas)
    ├── screens/
    │   ├── auth/
    │   │   ├── LoginScreen.tsx      # Login email/password + Google OAuth
    │   │   └── RegisterScreen.tsx   # Registro de cuenta nueva
    │   └── main/
    │       ├── DashboardScreen.tsx  # Resumen financiero + gráfico de torta
    │       ├── HistoryScreen.tsx    # Historial con búsqueda y eliminación
    │       ├── AddTransactionScreen.tsx # Crear ingreso/gasto
    │       ├── BudgetsScreen.tsx    # Presupuestos por categoría
    │       └── ProfileScreen.tsx    # Perfil + exportar PDF + logout
    ├── services/
    │   ├── transactionService.ts    # CRUD transacciones en Firestore
    │   └── budgetService.ts         # CRUD presupuestos en Firestore
    ├── store/
    │   ├── useAuthStore.ts          # Estado de autenticación
    │   ├── useTransactionStore.ts   # Estado + operaciones de transacciones
    │   └── useBudgetStore.ts        # Estado + operaciones de presupuestos
    ├── types/
    │   ├── transaction.ts           # Tipos Transaction, TransactionType, CATEGORIES
    │   └── budget.ts                # Tipo Budget
    └── theme/
        └── index.ts                 # Paleta de colores, spacing, borderRadius
```

---

## 3. Arquitectura y flujo de datos

```
Firebase Auth / Firestore
        │
        ▼
   Services (transactionService, budgetService)
        │
        ▼
   Zustand Stores (useTransactionStore, useBudgetStore, useAuthStore)
        │
        ▼
   Screens (leen y escriben al store)
```

**Flujo de autenticación:**
1. App inicia → AppNavigator escucha `onAuthStateChanged`
2. Si hay sesión guardada, Firebase la restaura (AsyncStorage)
3. Se actualiza `useAuthStore` → navegación cambia a MainTabNavigator
4. Al cerrar sesión, regresa a LoginScreen

**Flujo de transacciones:**
1. Usuario abre AddTransactionScreen → completa formulario
2. Se llama `useTransactionStore.addTransaction()`
3. El store llama `transactionService.addTransaction()` → escribe en Firestore
4. El store actualiza su array local (ordenado por fecha)
5. Dashboard e History se re-renderizan al recibir foco

**Flujo de exportación PDF:**
1. ProfileScreen → `generatePDF()`
2. Construye HTML con tabla de transacciones
3. `expo-print` convierte HTML → archivo PDF
4. `expo-sharing` abre diálogo de compartir del sistema

---

## 4. Configuración del entorno

### 4.1 Prerrequisitos

- Node.js 20 LTS (recomendado) o 18 LTS
- npm >= 9
- Expo CLI: `npm install -g expo-cli` (opcional, se puede usar `npx`)
- Cuenta de Firebase (gratuita)
- Cuenta de Expo (gratuita, para EAS)

### 4.2 Variables de entorno

Crea el archivo `.env.local` en la raíz del proyecto (`WalletTrack/.env.local`):

```env
# Firebase — obtenidas desde la consola de Firebase
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSy...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=tu-proyecto
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123

# Google OAuth — obtenidas desde Google Cloud Console
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=123-abc.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=123-xyz.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=123-ios.apps.googleusercontent.com
```

> **Importante:** `.env.local` nunca debe subirse al repositorio. Agrega `.env.local` a `.gitignore`.

### 4.3 Configurar Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Crea un proyecto nuevo o usa uno existente
3. Activa **Authentication** → Email/Password y Google
4. Activa **Firestore Database** → empieza en modo producción
5. En Configuración del proyecto → Tus apps → Web app → copia las credenciales al `.env.local`

### 4.4 Índices de Firestore requeridos

Crea estos índices compuestos en Firestore Console → Índices:

| Colección | Campo 1 | Campo 2 | Orden |
|---|---|---|---|
| `transactions` | `userId` ASC | `date` DESC | — |
| `budgets` | `userId` ASC | — | — |

---

## 5. Instalación y ejecución

```bash
# 1. Clonar / entrar al proyecto
cd WalletTrack

# 2. Instalar dependencias
npm install

# 3. Crear .env.local con las variables (ver sección 4.2)

# 4. Iniciar servidor de desarrollo
npx expo start -c

# Para Android específicamente
npx expo start --android

# Para iOS (requiere Mac)
npx expo start --ios
```

### Probar en dispositivo físico Android

1. Instala **Expo Go** desde Play Store
2. Ejecuta `npx expo start -c`
3. Escanea el QR que aparece en la terminal con la cámara o desde Expo Go
4. La app carga automáticamente

### Probar en emulador Android

1. Instala Android Studio con un AVD configurado
2. Inicia el emulador
3. Ejecuta `npx expo start --android`

---

## 6. Base de datos (Firestore)

### Colección `transactions`

```
transactions/{transactionId}
├── userId       string    — UID del usuario propietario
├── amount       number    — Monto de la transacción
├── type         string    — "income" | "expense"
├── category     string    — Nombre de categoría
├── date         string    — Fecha en ISO 8601 (ej: "2026-03-27T10:00:00.000Z")
├── note         string?   — Nota opcional
├── receiptUri   string?   — URI local de imagen de recibo (opcional)
└── createdAt    string    — Timestamp de creación en ISO 8601
```

### Colección `budgets`

```
budgets/{budgetId}
├── userId       string    — UID del usuario propietario
├── category     string    — Categoría presupuestada
└── limit        number    — Límite de gasto para esa categoría
```

### Reglas de seguridad de Firestore recomendadas

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /transactions/{transactionId} {
      allow read, write: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.userId;
    }
    match /budgets/{budgetId} {
      allow read, write: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

---

## 7. Pantallas y funcionalidades

### LoginScreen

- Autenticación con **email y contraseña**
- Autenticación con **Google OAuth** (via expo-auth-session)
- Manejo de errores con mensajes en pantalla
- Enlace a RegisterScreen

**Credenciales de prueba:** Crear cuenta en RegisterScreen o usar Google.

---

### RegisterScreen

- Registro con email y contraseña
- Validaciones: campos completos, contraseñas coinciden
- Redirección automática al login tras registro exitoso

---

### DashboardScreen (Resumen)

- **Balance actual** = Total ingresos − Total gastos
- **Tarjetas de resumen**: Total ingresos y total gastos del período
- **Gráfico de torta** (VictoryPie): gastos agrupados por categoría
- **Botón flotante (+)** para navegar a AddTransactionScreen
- Se recarga automáticamente al recibir foco (useFocusEffect)

**Colores del gráfico:**
```
Comida        → #4F46E5  (indigo)
Transporte    → #10B981  (verde)
Entretenimiento → #F59E0B (ámbar)
Vivienda      → #EF4444  (rojo)
Salud         → #8B5CF6  (violeta)
Educación     → #EC4899  (rosa)
Otros         → #14B8A6  (teal)
```

---

### HistoryScreen (Historial)

- Lista todas las transacciones del usuario
- **Búsqueda** en tiempo real por: nota, categoría o monto
- **Eliminar** transacción con botón de basurero
- Ingresos en verde, gastos en rojo
- Estado vacío cuando no hay transacciones

---

### AddTransactionScreen (Nueva Transacción)

- Selector **Gasto / Ingreso** (cambia categorías disponibles)
- Campo de **monto** (teclado numérico)
- Selector de **categoría** en pills
- **Fecha** con DatePicker nativo (iOS/Android) o campo de texto (Web)
- **Nota** opcional
- **Imagen de recibo** opcional (ImagePicker)
- Validación: monto > 0 y categoría seleccionada obligatorios

**Categorías disponibles:**

| Gastos | Ingresos |
|---|---|
| Comida | Salario |
| Transporte | Freelance |
| Entretenimiento | Inversiones |
| Vivienda | Regalos |
| Salud | Otros |
| Educación | |
| Otros | |

---

### BudgetsScreen (Presupuestos)

- Muestra una tarjeta por cada **categoría de gasto**
- **Barra de progreso** con gasto actual vs. límite definido
- Colores de alerta:
  - Normal (< 80%): color primario
  - Advertencia (80–99%): #F59E0B ámbar
  - Peligro (≥ 100%): #EF4444 rojo
- **Editar límite** inline con botón guardar/cancelar
- Crea el presupuesto si no existe, actualiza si ya existe

---

### ProfileScreen (Perfil)

- Muestra **avatar** con inicial del email
- Muestra **email** del usuario autenticado
- **Exportar Reporte Mensual**: genera PDF con:
  - Encabezado con mes y año
  - Resumen: ingresos, gastos, balance
  - Tabla detallada de todas las transacciones
- **Cerrar sesión**

---

## 8. Sistema de navegación

```
AppNavigator (Stack)
├── [No autenticado]
│   ├── LoginScreen
│   └── RegisterScreen
└── [Autenticado]
    ├── MainTabNavigator (Bottom Tabs)
    │   ├── DashboardScreen     — "Resumen"
    │   ├── HistoryScreen       — "Historial"
    │   ├── BudgetsScreen       — "Presupuestos"
    │   └── ProfileScreen       — "Perfil"
    └── AddTransactionScreen    — Modal (desde Dashboard)
```

La navegación raíz (`AppNavigator`) escucha `onAuthStateChanged` de Firebase. Mientras se verifica la sesión, muestra una pantalla en blanco (isLoading = true). Una vez confirmada la sesión, renderiza el stack correspondiente.

---

## 9. Estado global (Zustand)

### useAuthStore

```typescript
{
  user: User | null        // Usuario de Firebase Auth
  isLoading: boolean       // true mientras se verifica la sesión inicial
  setUser(user)            // Actualiza el usuario
  setLoading(loading)      // Actualiza el estado de carga
}
```

### useTransactionStore

```typescript
{
  transactions: Transaction[]
  isLoading: boolean
  error: string | null
  fetchTransactions(userId)   // Carga desde Firestore
  addTransaction(data)        // Crea en Firestore + actualiza local
  deleteTransaction(id)       // Elimina en Firestore + actualiza local
}
```

### useBudgetStore

```typescript
{
  budgets: Budget[]
  isLoading: boolean
  error: string | null
  fetchBudgets(userId)              // Carga desde Firestore
  saveBudget(data, existingId?)     // Crea o actualiza en Firestore
  deleteBudget(id)                  // Elimina en Firestore + local
}
```

---

## 10. Servicios Firebase

### transactionService.ts

| Función | Parámetros | Descripción |
|---|---|---|
| `addTransaction` | `Omit<Transaction, 'id' \| 'createdAt'>` | Agrega transacción, retorna con ID y createdAt |
| `getUserTransactions` | `userId: string` | Trae todas las transacciones del usuario, ordenadas por fecha DESC |
| `deleteTransaction` | `transactionId: string` | Elimina por ID |

### budgetService.ts

| Función | Parámetros | Descripción |
|---|---|---|
| `getUserBudgets` | `userId: string` | Trae todos los presupuestos del usuario |
| `saveBudget` | `budget, existingId?` | Crea si no hay existingId, actualiza si lo hay |
| `deleteBudget` | `budgetId: string` | Elimina por ID |

---

## 11. Tipos de datos

### Transaction

```typescript
interface Transaction {
  id?: string
  userId: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: string           // ISO 8601
  note?: string
  receiptUri?: string
  createdAt: string      // ISO 8601
}
```

### Budget

```typescript
interface Budget {
  id?: string
  userId: string
  category: string
  limit: number
}
```

---

## 12. Sistema de temas

El archivo `src/theme/index.ts` exporta `getTheme(colorScheme)` que retorna:

```typescript
{
  colors: {
    primary:    '#4F46E5'   // Indigo 600
    secondary:  '#10B981'   // Emerald 500
    danger:     '#EF4444'   // Red 500
    warning:    '#F59E0B'   // Amber 500
    success:    '#10B981'   // Emerald 500
    background: '#F8FAFC'   // Slate 50  (light) / '#0F172A' (dark)
    surface:    '#FFFFFF'   // White     (light) / '#1E293B' (dark)
    text:       '#0F172A'   // Slate 900 (light) / '#F8FAFC' (dark)
    textMuted:  '#64748B'   // Slate 500 (light) / '#94A3B8' (dark)
    border:     '#E2E8F0'   // Slate 200 (light) / '#334155' (dark)
  }
  spacing:      { xs:4, sm:8, md:16, lg:24, xl:32, xxl:48 }
  borderRadius: { sm:8, md:12, lg:16, xl:24, pill:9999 }
  isDark:       boolean
}
```

**Uso en pantallas:**
```typescript
const theme = getTheme(useColorScheme());
// theme.colors.primary, theme.spacing.md, etc.
```

---

## 13. Build y despliegue

### Build de desarrollo (para pruebas internas)

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login
eas login

# Registrar dispositivo Android
eas device:create

# Build de desarrollo para Android
eas build --profile development --platform android
```

### Build de preview (APK para compartir)

```bash
eas build --profile preview --platform android
```

Genera un APK descargable e instalable directamente en cualquier Android.

### Build de producción

```bash
eas build --profile production --platform android
```

### Perfiles de build (eas.json)

| Perfil | Tipo | Uso |
|---|---|---|
| `development` | Internal + DevClient | Desarrollo con hot reload nativo |
| `preview` | Internal | Pruebas con QA o clientes |
| `production` | Store | Publicación en Google Play / App Store |

---

## Notas adicionales

- La app actualmente **no implementa multi-usuario en tiempo real** — cada usuario ve solo sus propios datos filtrados por `userId`
- Las imágenes de recibos se guardan como **URI local** únicamente, no se suben a Firebase Storage
- El reporte PDF se genera **en el dispositivo** con todos los registros locales sin filtro de fechas (exporta todo el historial)
- El modo oscuro es **automático** según el sistema operativo del dispositivo
