// Redirect permanente → /auth/registro (URL canónica)
import { redirect } from 'next/navigation'
export default function Page() { redirect('/auth/registro') }
