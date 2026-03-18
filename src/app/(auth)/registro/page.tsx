// Página de registro
import type { Metadata } from 'next'
import RegistroForm from '@/components/auth/registro-form'

export const metadata: Metadata = {
  title: 'Crear cuenta | Seguros CLC',
  description: 'Crea tu cuenta en el portal de asegurado de Seguros CLC.',
}

export default function RegistroPage() {
  return <RegistroForm />
}
