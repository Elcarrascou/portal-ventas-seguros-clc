import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Editar Plan | Admin Seguros CLC' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
