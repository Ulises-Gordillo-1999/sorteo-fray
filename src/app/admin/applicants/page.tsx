import { createClient } from '@/lib/supabase/server'
import { ApplicantTable } from './ApplicantTable'
import { AlertCircle, UserPlus } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function ApplicantsPage() {
  const supabase = await createClient()

  // Buscar el ciclo activo (abierto o en borrador o cerrado, el más reciente que no sea archivado)
  const { data: currentCycle } = await supabase
    .from('cycles')
    .select('id, year, status')
    .neq('status', 'archived')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!currentCycle) {
    return (
      <Alert className="max-w-2xl">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Sin ciclo activo</AlertTitle>
        <AlertDescription>
          No hay ningún ciclo activo para mostrar aspirantes. Ve al Dashboard para crear uno.
        </AlertDescription>
      </Alert>
    )
  }

  // Obtener aspirantes del ciclo
  const { data: applicants } = await supabase
    .from('applicants')
    .select('*')
    .eq('cycle_id', currentCycle.id)
    .order('lottery_number', { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Gestión de Aspirantes</h1>
          <p className="text-slate-500 mt-1">
            Listado de inscritos para el ciclo {currentCycle.year} ({applicants?.length || 0} aspirantes)
          </p>
        </div>
        <Link href="/admin/applicants/new" className={buttonVariants({ className: "bg-blue-600 hover:bg-blue-700" })}>
          <UserPlus className="w-4 h-4 mr-2" />
          Carga Manual
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <ApplicantTable applicants={applicants || []} cycleId={currentCycle.id} />
      </div>
    </div>
  )
}
