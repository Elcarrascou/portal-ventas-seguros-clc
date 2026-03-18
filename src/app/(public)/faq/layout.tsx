import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Preguntas Frecuentes | Seguros CLC',
  description: 'Resuelve tus dudas sobre coberturas, deducibles, reembolsos y contratación de seguros de salud y vida en Clínica Las Condes.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
