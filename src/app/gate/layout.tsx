import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Acceso — Seguros CLC',
  robots: 'noindex, nofollow',
}

export default function GateLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
