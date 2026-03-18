// Página de recuperación de contraseña
import type { Metadata } from 'next'
import RecuperarForm from '@/components/auth/recuperar-form'

export const metadata: Metadata = {
  title: 'Recuperar contraseña | Seguros CLC',
  description: 'Recupera el acceso a tu cuenta de Seguros CLC.',
}

export default function RecuperarPage() {
  return <RecuperarForm />
}
