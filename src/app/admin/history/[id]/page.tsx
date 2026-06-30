import { createClient } from '@/lib/supabase/server'
import { HistoryClient } from './HistoryClient'
import { ArrowLeft, Calendar, History, Users } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export const dynamic = 'force-dynamic'

export default async function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  // Buscar el ciclo
  const { data: cycle } = await supabase
    .from('cycles')
    .select('*')
    .eq('id', id)
    .single()

  if (!cycle) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto text-center py-20">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Ciclo no encontrado</h1>
        <p className="text-slate-500">El ciclo que intentas visualizar no existe o fue eliminado.</p>
        <Link href="/admin/history" className={buttonVariants({ variant: 'default' })}>
          Volver al Historial
        </Link>
      </div>
    )
  }

  // Obtener aspirantes del ciclo
  const { data: applicants } = await supabase
    .from('applicants')
    .select('id, first_name, last_name, dni, status, lottery_position')
    .eq('cycle_id', cycle.id)
    .order('last_name', { ascending: true })

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/history" className={buttonVariants({ variant: 'ghost', size: 'icon' })}>
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <History className="w-7 h-7 text-blue-600" />
              Detalle del Ciclo {cycle.year}
            </h1>
            <p className="text-slate-500 mt-1">Registros históricos de inscripciones y sorteo (Solo lectura).</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-white border border-slate-200 shadow-sm rounded-lg px-4 py-2 flex items-center gap-3">
            <Users className="w-5 h-5 text-slate-400" />
            <div>
              <div className="text-xs text-slate-500 font-medium uppercase">Inscriptos</div>
              <div className="font-bold text-slate-900">{applicants?.length || 0}</div>
            </div>
          </div>
          <div className="bg-white border border-slate-200 shadow-sm rounded-lg px-4 py-2 flex items-center gap-3">
            <Calendar className="w-5 h-5 text-slate-400" />
            <div>
              <div className="text-xs text-slate-500 font-medium uppercase">Cupo Sorteo</div>
              <div className="font-bold text-slate-900">{cycle.max_quota}</div>
            </div>
          </div>
        </div>
      </div>

      <HistoryClient cycle={cycle} applicants={applicants || []} />
    </div>
  )
}
