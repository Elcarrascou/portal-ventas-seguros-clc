# Portal de Ventas Seguros CLC

Portal digital para la cotización y contratación de seguros de salud y vida de Clínica Las Condes.

## Stack tecnológico

- **Framework:** Next.js 15 (App Router)
- **Lenguaje:** TypeScript (strict)
- **Estilos:** Tailwind CSS
- **Backend / Base de datos:** Supabase (PostgreSQL + Auth + Storage)

## Descripción

Plataforma web que permite a los clientes de CLC explorar, cotizar y contratar productos de seguros de salud y vida. Incluye un portal privado donde el asegurado puede revisar sus pólizas, coberturas y gestionar su información personal.

## Setup

### 1. Clonar el repositorio

```bash
git clone <repo-url>
cd portal-ventas-seguros-clc
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Edita `.env.local` y reemplaza los valores placeholder con los de tu proyecto Supabase:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

## Variables de entorno

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima pública de Supabase |

## Estructura del proyecto

```
portal-ventas-seguros-clc/
├── src/
│   ├── app/
│   │   ├── (public)/          # Rutas públicas — landing, productos
│   │   ├── (auth)/            # Rutas de autenticación — login, registro
│   │   └── (portal)/          # Rutas privadas del asegurado
│   ├── components/
│   │   ├── ui/                # Componentes base reutilizables
│   │   ├── layout/            # Header, Footer, Navbar
│   │   ├── seguros/           # Componentes específicos de productos
│   │   └── cotizador/         # Componentes del flujo de cotización
│   ├── lib/
│   │   ├── supabase/          # Cliente y configuración de Supabase
│   │   └── utils/             # Funciones utilitarias
│   ├── types/                 # Tipos TypeScript del dominio
│   ├── hooks/                 # Custom React hooks
│   └── constants/             # Constantes y configuración
├── middleware.ts               # Middleware principal Next.js
├── .env.local                  # Variables de entorno (no commitear)
└── README.md
```
