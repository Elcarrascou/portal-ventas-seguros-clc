// Página recuperar contraseña — Server Component
// URL: /auth/recuperar
import type { Metadata } from 'next'
import RecuperarForm from '@/components/auth/recuperar-form'

export const metadata: Metadata = {
  title: 'Recuperar Contraseña',
  description: 'Recupera el acceso a tu portal de asegurado de Seguros CLC.',
}

export default function RecuperarPage() {
  return <RecuperarForm />
}
