// Redirect permanente → /auth/login (URL canónica)
import { redirect } from 'next/navigation'
export default function Page() { redirect('/auth/login') }
