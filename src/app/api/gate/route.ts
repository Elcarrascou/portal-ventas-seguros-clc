import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const { user, pass } = await request.json()

  const validUser = process.env.GATE_USER
  const validPass = process.env.GATE_PASS

  if (!validUser || !validPass) {
    return NextResponse.json(
      { error: 'Gate no configurado' },
      { status: 500 }
    )
  }

  if (user !== validUser || pass !== validPass) {
    return NextResponse.json(
      { error: 'Credenciales incorrectas' },
      { status: 401 }
    )
  }

  // Obtener la URL de redirección del referer o usar '/'
  const redirectTo = request.nextUrl.searchParams.get('from') || '/'

  const response = NextResponse.json({ redirect: redirectTo })

  // Cookie de sesión gate — dura 7 días
  response.cookies.set('gate_session', 'allowed', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 días
    path: '/',
  })

  return response
}
