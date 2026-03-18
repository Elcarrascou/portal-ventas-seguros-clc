'use client'
// Hook SSR-safe para detectar viewport actual
// Retorna false en todos los breakpoints durante SSR (evita hydration mismatch)
// Se actualiza al montar y al redimensionar

import { useState, useEffect } from 'react'

interface Breakpoints {
  isMobile:  boolean   // < 768px
  isTablet:  boolean   // 768px – 1023px
  isDesktop: boolean   // >= 1024px
  mounted:   boolean   // false en SSR / primer render
}

const DEFAULT: Breakpoints = {
  isMobile:  false,
  isTablet:  false,
  isDesktop: true,
  mounted:   false,
}

export function useMobile(): Breakpoints {
  const [state, setState] = useState<Breakpoints>(DEFAULT)

  useEffect(() => {
    function update() {
      const w = window.innerWidth
      setState({
        isMobile:  w < 768,
        isTablet:  w >= 768 && w < 1024,
        isDesktop: w >= 1024,
        mounted:   true,
      })
    }

    update()

    // matchMedia es más eficiente que resize para breakpoints fijos
    const mqMobile  = window.matchMedia('(max-width: 767px)')
    const mqTablet  = window.matchMedia('(min-width: 768px) and (max-width: 1023px)')

    mqMobile.addEventListener('change', update)
    mqTablet.addEventListener('change', update)

    return () => {
      mqMobile.removeEventListener('change', update)
      mqTablet.removeEventListener('change', update)
    }
  }, [])

  return state
}
