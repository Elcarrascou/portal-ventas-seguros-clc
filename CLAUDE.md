# Portal de Ventas — Seguros CLC

## Identidad del Proyecto
Portal de ventas online de seguros individuales de salud y vida para
Seguros CLC S.A., filial de Clínica Las Condes. El prestador preferente
exclusivo es Clínica Las Condes.

## Stack Tecnológico
- Framework: Next.js 14 con App Router
- Lenguaje: TypeScript
- Estilos: Tailwind CSS
- Base de datos y auth: Supabase
- Pagos: Webpay (Transbank)
- Deploy: Vercel

## Paleta de Colores (usar siempre estos valores)
- Blanco: #ffffff
- Verde lima (acento/CTA): #a6bf00
- Azul medio (primario): #345fb9
- Azul marino (headers/texto): #1b365d
- Azul claro (hover/secundario): #4a75b3

## Productos del Portal
1. Seguro Vive CLC Fonasa — catastrófico para afiliados FONASA
2. Seguro Vive CLC Isapre — catastrófico para afiliados Isapre
3. Seguro Oncológico — cobertura específica cáncer en CLC
4. Seguro Cardiológico — cobertura cardiovascular hasta 7.000 UF
5. Seguro Escolar — accidentes para escolares
6. Seguro Recién Nacido — cobertura para recién nacidos

## Principios de UX (seguir siempre)
- Mobile first en todo momento
- Progressive disclosure en formularios (máximo 2 preguntas por paso)
- Indicador de progreso en todos los flujos de cotización
- Lenguaje simple, nunca técnico ni legal en la UI
- CTA principal siempre en color #a6bf00
- Precios siempre en UF con equivalente en pesos chilenos

## Referencia de Inspiración UX
Seguros Falabella Chile — flujo de cotización en pasos simples,
cards comparativas de planes, diseño limpio con mucho whitespace.

## Diferencial de Marca
El prestigio de Clínica Las Condes debe estar presente en todo
el sitio. No solo vendemos precio — vendemos acceso a la mejor
clínica de Chile.

## Estructura de Carpetas
src/
├── app/
│   ├── (public)/        # Landing, productos, cotizador
│   ├── (auth)/          # Login, registro
│   └── (portal)/        # Área privada del asegurado
├── components/
│   ├── ui/              # Componentes base
│   ├── layout/          # Header, Footer, Nav
│   ├── seguros/         # Cards de productos
│   └── cotizador/       # Flujo de cotización
├── lib/supabase/        # Cliente Supabase
├── types/               # Tipos TypeScript
├── hooks/               # Custom hooks
└── constants/           # Configuración y constantes

## Convenciones de Código
- Componentes: PascalCase
- Funciones y variables: camelCase
- Archivos de componentes: kebab-case.tsx
- Tipos TypeScript: siempre definir, nunca usar any
- Comentarios: en español
- Siempre usar 'use client' solo cuando sea estrictamente necesario
- Preferir Server Components por defecto

## Reglas Críticas de Arquitectura

- NUNCA hardcodear datos que pertenecen a la base de datos
  (nombres de productos, precios, coberturas, textos de planes)
- Todos los datos de productos, planes y coberturas
  se obtienen SIEMPRE desde Supabase via consultas
- Los componentes reciben datos como props,
  nunca los definen internamente
- Las constantes permitidas en código son solo:
  colores, rutas de navegación, y configuración técnica
- Si necesitas datos de prueba, usar los que ya están
  insertados en Supabase, no crear arrays locales

## Comandos Útiles
- Dev: npm run dev
- Build: npm run build
- Supabase local: npx supabase start
