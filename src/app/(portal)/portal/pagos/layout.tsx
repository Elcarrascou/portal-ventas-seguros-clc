import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Historial de Pagos | Seguros CLC' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
