import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('contratos')
    .select('numero_poliza')
    .eq('id', id)
    .single()

  return {
    title: data ? `Póliza ${data.numero_poliza} | Seguros CLC` : 'Detalle Póliza | Seguros CLC',
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
