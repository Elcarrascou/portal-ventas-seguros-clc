// Layout Auth — sin Header ni Footer del sitio
// Split: panel izquierdo oscuro con marca | panel derecho blanco con formulario
import Link from 'next/link'

// SVG del escudo CLC — hoistado fuera del componente (rendering-hoist-jsx)
const ShieldDecoration = (
  <svg viewBox="0 0 200 220" fill="none" xmlns="http://www.w3.org/2000/svg"
    className="w-32 h-36 opacity-20" aria-hidden="true">
    <path d="M100 5L10 45V110C10 158 52 200 100 215C148 200 190 158 190 110V45L100 5Z"
      fill="white" />
    <path d="M100 30L35 62V110C35 148 64 182 100 194C136 182 165 148 165 110V62L100 30Z"
      fill="rgba(52,95,185,0.6)" />
    <rect x="87" y="75" width="26" height="70" rx="8" fill="white" opacity="0.9" />
    <rect x="63" y="99" width="74" height="26" rx="8" fill="#a6bf00" opacity="0.9" />
  </svg>
)

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex">

      {/* ── Panel izquierdo: marca ── (solo desktop) */}
      <div
        className="hidden lg:flex lg:w-[45%] flex-col justify-between p-10 relative overflow-hidden"
        style={{ backgroundColor: '#1b365d' }}
      >
        {/* Patrón de puntos */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
          aria-hidden="true"
        />
        {/* Círculo decorativo grande */}
        <div
          className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full opacity-10"
          style={{ backgroundColor: '#345fb9' }}
          aria-hidden="true"
        />
        <div
          className="absolute top-1/3 -right-16 w-48 h-48 rounded-full opacity-10"
          style={{ backgroundColor: '#a6bf00' }}
          aria-hidden="true"
        />

        {/* Logo */}
        <Link href="/" className="relative flex items-center gap-3 group w-fit">
          <svg width="34" height="40" viewBox="0 0 36 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M18 1L2 8.5V21C2 30.8 9.4 39.8 18 42C26.6 39.8 34 30.8 34 21V8.5L18 1Z" fill="rgba(255,255,255,0.15)" />
            <path d="M18 7.5L8 13V21C8 27.8 12.6 34 18 36C23.4 34 28 27.8 28 21V13L18 7.5Z" fill="rgba(52,95,185,0.5)" />
            <rect x="15.5" y="14.5" width="5" height="13" rx="1.5" fill="white" />
            <rect x="11.5" y="18.5" width="13" height="5" rx="1.5" fill="#a6bf00" />
          </svg>
          <div className="flex flex-col leading-tight">
            <span className="font-black text-[12px] tracking-[0.18em] uppercase text-white">SEGUROS CLC</span>
            <span className="font-semibold text-[9px] tracking-[0.14em] uppercase" style={{ color: '#a6bf00' }}>
              FILIAL CLÍNICA LAS CONDES
            </span>
          </div>
        </Link>

        {/* Contenido central */}
        <div className="relative flex-1 flex flex-col justify-center py-12">
          {ShieldDecoration}
          <h2 className="text-3xl font-black text-white leading-snug mt-6 mb-4">
            Tu salud, nuestra{' '}
            <span style={{ color: '#a6bf00' }}>prioridad</span>
          </h2>
          <p className="text-base leading-relaxed mb-8" style={{ color: 'rgba(255,255,255,0.65)' }}>
            Accede a tu portal de asegurado y gestiona tus coberturas con
            el respaldo de Clínica Las Condes.
          </p>

          {/* Stats */}
          <div className="flex flex-col gap-3">
            {[
              { stat: '170.000+', desc: 'asegurados confían en nosotros' },
              { stat: '31 años',  desc: 'de experiencia en salud' },
              { stat: 'Calificación A', desc: 'Feller Rate' },
            ].map(({ stat, desc }) => (
              <div key={stat} className="flex items-center gap-3">
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: '#a6bf00' }}
                  aria-hidden="true"
                />
                <span className="text-sm">
                  <strong className="text-white font-bold">{stat}</strong>{' '}
                  <span style={{ color: 'rgba(255,255,255,0.55)' }}>{desc}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer del panel */}
        <p className="relative text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
          © {new Date().getFullYear()} Seguros CLC S.A. · Supervisado por la CMF
        </p>
      </div>

      {/* ── Panel derecho: formulario ── */}
      <div className="flex-1 flex flex-col">
        {/* Logo mobile (solo se ve en móvil) */}
        <div className="lg:hidden flex items-center gap-3 px-6 pt-6 pb-2">
          <Link href="/" className="flex items-center gap-2.5">
            <svg width="28" height="32" viewBox="0 0 36 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M18 1L2 8.5V21C2 30.8 9.4 39.8 18 42C26.6 39.8 34 30.8 34 21V8.5L18 1Z" fill="#1b365d" />
              <path d="M18 7.5L8 13V21C8 27.8 12.6 34 18 36C23.4 34 28 27.8 28 21V13L18 7.5Z" fill="#345fb9" />
              <rect x="15.5" y="14.5" width="5" height="13" rx="1.5" fill="white" />
              <rect x="11.5" y="18.5" width="13" height="5" rx="1.5" fill="#a6bf00" />
            </svg>
            <div className="flex flex-col leading-tight">
              <span className="font-black text-[11px] tracking-widest uppercase" style={{ color: '#1b365d' }}>SEGUROS CLC</span>
              <span className="font-semibold text-[8px] tracking-wider uppercase" style={{ color: '#a6bf00' }}>FILIAL CLÍNICA LAS CONDES</span>
            </div>
          </Link>
        </div>

        {/* Contenido del formulario */}
        <div className="flex-1 flex items-center justify-center px-6 py-8">
          <div className="w-full max-w-sm">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
