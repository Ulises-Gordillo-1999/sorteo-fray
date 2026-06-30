import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Users, History } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function HistoryPage() {
  const supabase = await createClient()

  // Buscar todos los ciclos y la cantidad de inscriptos
  const { data: cycles } = await supabase
    .from('cycles')
    .select('*, applicants(count)')
    .order('year', { ascending: false })

  const statusMap: Record<string, { label: string, color: string }> = {
    'draft': { label: 'Borrador', color: 'bg-slate-200 text-slate-800' },
    'open': { label: 'Abierto', color: 'bg-green-100 text-green-800' },
    'closed': { label: 'Cerrado', color: 'bg-red-100 text-red-800' },
    'published': { label: 'Resultados Públicos', color: 'bg-emerald-100 text-emerald-800' },
    'archived': { label: 'Archivado', color: 'bg-slate-800 text-slate-200' },
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <History className="w-8 h-8 text-blue-600" />
          Historial de Ciclos
        </h1>
        <p className="text-slate-500 mt-1">Explora los registros y ganadores de ciclos anteriores.</p>
      </div>

      {!cycles || cycles.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-12 text-slate-500">
            <History className="w-12 h-12 mb-4 text-slate-300" />
            <p className="text-lg font-medium text-slate-900">No hay ciclos registrados</p>
            <p>Aún no existen ciclos en la base de datos.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cycles.map((cycle) => {
            const count = cycle.applicants?.[0]?.count || 0
            const statusInfo = statusMap[cycle.status] || { label: cycle.status, color: 'bg-slate-100 text-slate-800' }
            
            return (
              <Link key={cycle.id} href={`/admin/history/${cycle.id}`} className="group">
                <Card className="h-full hover:border-blue-400 hover:shadow-md transition-all cursor-pointer">
                  <CardHeader className="pb-3 border-b border-slate-100">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-2xl font-bold text-slate-800">
                        Ciclo {cycle.year}
                      </CardTitle>
                      <Badge variant="secondary" className={statusInfo.color}>
                        {statusInfo.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="flex items-center text-slate-500 mb-1">
                          <Users className="w-4 h-4 mr-1.5" />
                          Inscriptos
                        </div>
                        <div className="font-semibold text-slate-900 text-lg">{count}</div>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="flex items-center text-slate-500 mb-1">
                          <Calendar className="w-4 h-4 mr-1.5" />
                          Cupo Máximo
                        </div>
                        <div className="font-semibold text-slate-900 text-lg">{cycle.max_quota}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
