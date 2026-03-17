// Página login — Server Component
// URL: /auth/login
import type { Metadata } from 'next'
import LoginForm from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Iniciar Sesión',
  description: 'Ingresa a tu portal de asegurado de Seguros CLC.',
}

interface Props {
  searchParams: Promise<{ message?: string }>
}

export default async function LoginPage({ searchParams }: Props) {
  const { message } = await searchParams
  return <LoginForm mensajeExito={message} />
}
