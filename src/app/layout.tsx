// Layout raíz — solo shell HTML + fuente + metadata global
// Header y Footer se agregan en cada route group layout que los necesita
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

// Fuente Inter hoistada a nivel módulo (server-hoist-static-io)
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Seguros CLC | Filial Clínica Las Condes',
    template: '%s | Seguros CLC',
  },
  description:
    'Seguros de salud y vida respaldados por Clínica Las Condes. Cobertura catastrófica, oncológica, cardiológica, escolar y más. Cotiza en línea en minutos.',
  keywords: [
    'seguros de salud',
    'seguros de vida',
    'Clínica Las Condes',
    'seguro catastrófico',
    'FONASA',
    'Isapre',
    'seguro oncológico',
    'Chile',
  ],
  authors: [{ name: 'Seguros CLC S.A.' }],
  creator: 'Seguros CLC S.A.',
  metadataBase: new URL('https://seguros.clinicalascondes.cl'),
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    siteName: 'Seguros CLC',
    title: 'Seguros CLC | Filial Clínica Las Condes',
    description:
      'Seguros de salud y vida respaldados por la excelencia médica de Clínica Las Condes.',
  },
  robots: { index: true, follow: true },
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1, // Evita zoom automático en iOS en campos de formulario
  themeColor: '#1b365d',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
