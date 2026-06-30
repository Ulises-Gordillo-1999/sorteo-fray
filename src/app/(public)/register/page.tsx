import { createClient } from '@/lib/supabase/server'
import { AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import RegistrationForm from './RegistrationForm'

export const dynamic = 'force-dynamic'

export default async function RegisterPage() {
  const supabase = await createClient()

  // Buscar el ciclo abierto
  const { data: cycle } = await supabase
    .from('cycles')
    .select('*, applicants(count)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!cycle) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6 text-amber-600">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-4">Inscripciones Cerradas</h2>
        <p className="text-slate-600 mb-8 text-lg">
          Actualmente no hay ningún periodo de inscripción abierto. Por favor, vuelve más adelante o consulta las fechas en la página principal.
        </p>
        <Link href="/" className={buttonVariants()}>
          Volver al inicio
        </Link>
      </div>
    )
  }

  // Verificar cupos disponibles
  // Nota: applicants(count) devuelve [{ count: X }] en Supabase JS
  const currentApplicantsCount = cycle.applicants[0]?.count || 0

  if (currentApplicantsCount >= cycle.max_quota) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-4">Cupo Completo</h2>
        <p className="text-slate-600 mb-8 text-lg">
          Lamentablemente, el cupo máximo de {cycle.max_quota} inscripciones para este ciclo ya se ha completado.
        </p>
        <Link href="/" className={buttonVariants()}>
          Volver al inicio
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900">Formulario de Inscripción</h1>
        <p className="text-slate-500 mt-2">Completa los datos del aspirante para participar en el sorteo.</p>
        <div className="inline-block mt-4 bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium">
          Cupos disponibles: {cycle.max_quota - currentApplicantsCount} de {cycle.max_quota}
        </div>
      </div>

      <div className="bg-white p-6 sm:p-10 rounded-3xl shadow-xl border border-slate-100">
        <RegistrationForm cycleId={cycle.id} />
      </div>
    </div>
  )
}
