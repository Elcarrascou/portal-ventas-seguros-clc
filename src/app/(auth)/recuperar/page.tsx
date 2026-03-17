// Redirect permanente → /auth/recuperar (URL canónica)
import { redirect } from 'next/navigation'
export default function Page() { redirect('/auth/recuperar') }
