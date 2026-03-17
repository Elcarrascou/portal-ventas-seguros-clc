// Página registro — Server Component
// URL: /auth/registro
import type { Metadata } from 'next'
import RegistroForm from '@/components/auth/registro-form'

export const metadata: Metadata = {
  title: 'Crear Cuenta',
  description: 'Crea tu cuenta en el portal de asegurado de Seguros CLC.',
}

export default function RegistroPage() {
  return <RegistroForm />
}
