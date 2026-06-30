import { createClient } from '@/lib/supabase/server'
import { LotteryUI } from './LotteryUI'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function LotteryPage() {
  const supabase = await createClient()

  // Buscar el ciclo activo (abierto)
  const { data: currentCycle } = await supabase
    .from('cycles')
    .select('id, year, status')
    .in('status', ['open', 'closed', 'published'])
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!currentCycle) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Sorteo de Ingreso</h1>
        </div>
        <Alert className="bg-amber-50 border-amber-200">
          <AlertCircle className="h-5 w-5 text-amber-600" />
          <AlertTitle className="text-amber-800 text-lg">Sorteo no disponible</AlertTitle>
          <AlertDescription className="text-amber-700 mt-2">
            No hay ningún ciclo de inscripción "Abierto" en este momento. Solo se puede realizar el sorteo cuando las inscripciones están abiertas y se decide finalizarlas para obtener los ganadores.
          </AlertDescription>
        </Alert>
        <Link href="/admin/dashboard" className={buttonVariants()}>
          Ir al Dashboard
        </Link>
      </div>
    )
  }

  // Contar aspirantes válidos (registrados)
  const { count } = await supabase
    .from('applicants')
    .select('id', { count: 'exact', head: true })
    .eq('cycle_id', currentCycle.id)
    .eq('status', 'registered')

  // Obtener resultados si ya está cerrado
  let initialResults = null
  if (currentCycle.status === 'closed' || currentCycle.status === 'published') {
    const { data: titulares } = await supabase
      .from('applicants')
      .select('id, first_name, last_name, dni, lottery_number')
      .eq('cycle_id', currentCycle.id)
      .eq('status', 'titular')
      .order('lottery_position', { ascending: true })
      
    const { data: suplentes } = await supabase
      .from('applicants')
      .select('id, first_name, last_name, dni, lottery_number')
      .eq('cycle_id', currentCycle.id)
      .eq('status', 'suplente')
      .order('lottery_position', { ascending: true })
      
    if (titulares && suplentes) {
      initialResults = { titulares, suplentes }
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Sorteo Oficial</h1>
        <p className="text-slate-500 mt-2 text-lg">Ciclo {currentCycle.year}</p>
      </div>

      <LotteryUI cycle={currentCycle} totalApplicants={count || 0} initialResults={initialResults} />
    </div>
  )
}
