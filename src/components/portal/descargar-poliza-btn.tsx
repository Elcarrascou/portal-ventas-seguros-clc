'use client'

// Botón que abre la vista de impresión de la póliza en nueva pestaña

interface Props {
  contratoId: string
}

export default function DescargarPolizaBtn({ contratoId }: Props) {
  function handleClick() {
    window.open(`/api/polizas/${contratoId}/pdf`, '_blank')
  }

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm border transition-colors hover:bg-blue-50"
      style={{ color: '#345fb9', borderColor: '#345fb9' }}
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
      Descargar Póliza PDF
    </button>
  )
}
