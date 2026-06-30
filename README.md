# 🎓 Sistema de Sorteo de Ingreso - Colegio Fray Mamerto Esquiú

Sistema integral de gestión de aspirantes y sorteo oficial para los ingresantes al Nivel Secundario del Colegio Fray Mamerto Esquiú, dependiente de la Universidad Nacional de Catamarca (UNCA).

## 🚀 Resumen del Sistema

El proyecto consta de dos partes principales interconectadas:
1. **Portal Público (Landing Page):** Un sitio accesible para padres y tutores donde pueden visualizar el estado del proceso, revisar normativas e inscribir a sus hijos mediante un formulario con validación estricta y captura de imágenes.
2. **Panel Administrativo (Dashboard):** Un sistema de gestión interno seguro para que las autoridades aprueben aspirantes, administren los cupos, ejecuten el sorteo oficial y publiquen los resultados finales.

## 💻 Stack Tecnológico

- **Framework Core:** [Next.js 16](https://nextjs.org/) (App Router, Server Actions)
- **Base de Datos & Auth:** [Supabase](https://supabase.com/) (PostgreSQL, Row-Level Security, Storage)
- **Estilos:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Componentes UI:** [shadcn/ui](https://ui.shadcn.com/) (Radix UI)
- **Validaciones:** React Hook Form + Zod
- **Otros:** `canvas-confetti` (Animaciones), `xlsx` (Exportación Excel).

## 📂 Estructura del Proyecto

El código fuente está estructurado de la siguiente forma dentro de `src/app`:

- `(public)`: Rutas públicas del sistema.
  - `/`: Landing Page que muestra dinámicamente si hay inscripciones abiertas o los resultados publicados.
  - `/register`: Formulario de inscripción pública para nuevos aspirantes.
- `(auth)`: Rutas de autenticación (Login).
- `admin`: Panel de administración (Protegido por Middleware).
  - `/dashboard`: Panel principal, control del ciclo activo.
  - `/applicants`: CRUD de gestión y validación de aspirantes.
  - `/lottery`: Sistema oficial de sorteo (Animado).
  - `/history`: Historial inmutable de ciclos pasados.

## 🔄 Lógica de Negocio (Ciclos y Estados)

El sistema opera basándose en **Ciclos** (ej. Ciclo 2027). Solo puede existir **un ciclo activo** al mismo tiempo. El comportamiento de la Landing Page pública y el módulo de sorteo depende exclusivamente del `status` de dicho ciclo.

### Estados de un Ciclo
1. `draft` (Borrador): El ciclo está configurado, pero no visible al público. La página pública dice que "No hay inscripciones abiertas".
2. `open` (Abierto): El ciclo es visible al público. Los aspirantes pueden inscribirse desde la página pública.
3. `closed` (Cerrado): Las inscripciones finalizan. El panel administrativo permite ejecutar el Sorteo Oficial.
4. `published` (Resultados Públicos): Los ganadores (titulares y suplentes) se exponen en la página pública de forma ofuscada para proteger la identidad (`XX.***.XXX`).
5. `archived` (Archivado): El ciclo finaliza completamente. Queda guardado en el módulo "Historial" y desaparece del Dashboard para dar lugar al próximo año.

### Estados de un Aspirante (`applicant`)
1. `pending`: El aspirante completó el formulario público y debe ser revisado.
2. `registered`: El administrador validó al aspirante. Está listo para participar del sorteo.
3. `titular`: El aspirante ganó una vacante principal en el sorteo.
4. `suplente`: El aspirante ganó una posición en la lista de espera.
5. `rejected`: La inscripción fue rechazada (ej. documentos inválidos o duplicados).

## 🔧 Configuración y Despliegue

### Requisitos Locales
1. Clonar el repositorio.
2. Instalar dependencias con `npm install`.
3. Crear un archivo `.env.local` en la raíz del proyecto.

### Variables de Entorno (.env.local)
Deberás configurar las credenciales de tu proyecto de Supabase:
```env
NEXT_PUBLIC_SUPABASE_URL="tu_url_de_supabase"
NEXT_PUBLIC_SUPABASE_ANON_KEY="tu_anon_key"
SUPABASE_SERVICE_ROLE_KEY="tu_service_role_key"
```

### Ejecutar Localmente
```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

### Restricciones de Supabase (Importante)
Asegúrate de que en el editor de SQL de Supabase tengas configurado el ENUM `cycle_status` correctamente con los siguientes valores permitidos:
```sql
ALTER TYPE cycle_status ADD VALUE IF NOT EXISTS 'draft';
ALTER TYPE cycle_status ADD VALUE IF NOT EXISTS 'open';
ALTER TYPE cycle_status ADD VALUE IF NOT EXISTS 'closed';
ALTER TYPE cycle_status ADD VALUE IF NOT EXISTS 'published';
ALTER TYPE cycle_status ADD VALUE IF NOT EXISTS 'archived';
```
