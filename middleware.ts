// Middleware principal de Next.js — gestión de sesión y protección de rutas
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ── Gate de acceso (staging protection) ──────────────
  // Rutas que bypasean el gate siempre
  const GATE_BYPASS = [
    '/gate',
    '/api/gate',
    '/_next',
    '/favicon',
    '/logo',
  ]

  const bypassGate = GATE_BYPASS.some(p => pathname.startsWith(p))

  if (!bypassGate) {
    const gateCookie = request.cookies.get('gate_session')
    if (!gateCookie || gateCookie.value !== 'allowed') {
      const url = request.nextUrl.clone()
      url.pathname = '/gate'
      url.searchParams.set('from', pathname)
      return NextResponse.redirect(url)
    }
  }
  // ── Fin gate ──────────────────────────────────────────

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Redirigir a /portal si ya está autenticado e intenta acceder a /auth
  if (user && ['/login', '/registro', '/recuperar'].includes(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = '/portal'
    return NextResponse.redirect(url)
  }

  // Proteger rutas privadas — redirigir a login si no autenticado
  const PROTECTED = ['/portal', '/admin', '/ejecutivo']
  if (!user && PROTECTED.some(p => pathname.startsWith(p))) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }
  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
