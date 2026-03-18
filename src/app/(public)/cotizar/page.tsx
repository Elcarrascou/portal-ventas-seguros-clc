// /cotizar sin slug — redirige a /seguros para que el usuario elija primero el producto
import { redirect } from 'next/navigation'

export default function CotizarPage() {
  redirect('/seguros')
}
