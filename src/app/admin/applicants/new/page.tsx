import { createClient } from '@/lib/supabase/server'
import RegistrationForm from '@/app/(public)/register/RegistrationForm'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export const dynamic = 'force-dynamic'

export default async function NewApplicantPage() {
  const supabase = await createClient()

  // Buscar el ciclo activo (abierto o en borrador, el más reciente que no sea archivado)
  const { data: currentCycle } = await supabase
    .from('cycles')
    .select('id, year')
    .neq('status', 'archived')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!currentCycle) {
    return (
      <div className="space-y-6">
        <Link href="/admin/applicants" className={`${buttonVariants({ variant: 'ghost' })} mb-4`}>
          <ArrowLeft className="w-4 h-4 mr-2"/> Volver a Aspirantes
        </Link>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No hay ciclo disponible</AlertTitle>
          <AlertDescription>
            Debes crear un ciclo desde el Dashboard antes de poder inscribir aspirantes.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4 mb-4">
        <Link href="/admin/applicants" className={buttonVariants({ variant: 'ghost', size: 'icon' })}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Carga Manual de Aspirante</h1>
          <p className="text-slate-500 mt-1">Registrando en el ciclo {currentCycle.year}</p>
        </div>
      </div>

      <Alert className="bg-blue-50 border-blue-200">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertTitle className="text-blue-800">Modo Administrativo</AlertTitle>
        <AlertDescription className="text-blue-700">
          Estás registrando a un aspirante manualmente. Esta acción omite las restricciones públicas de fechas de cierre, pero seguirá asignando un Número de Sorteo válido e incrementando el contador.
        </AlertDescription>
      </Alert>

      <div className="bg-white p-6 sm:p-10 rounded-2xl shadow-sm border border-slate-200">
        <RegistrationForm cycleId={currentCycle.id} />
      </div>
    </div>
  )
}
