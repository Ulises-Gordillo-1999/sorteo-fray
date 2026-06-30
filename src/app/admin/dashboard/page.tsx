import { createClient } from '@/lib/supabase/server'
import { CycleManager } from './CycleManager'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { UserPlus, Gift } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Buscar el ciclo más reciente que no esté archivado
  const { data: currentCycle } = await supabase
    .from('cycles')
    .select('*, applicants(count)')
    .neq('status', 'archived')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  const applicantsCount = currentCycle?.applicants?.[0]?.count || 0

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard General</h1>
        <p className="text-slate-500 mt-1">Visión general del estado actual del proceso de inscripción.</p>
      </div>

      <CycleManager currentCycle={currentCycle || null} applicantsCount={applicantsCount} />

      {currentCycle && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <Link href="/admin/applicants" className="group">
            <Card className="hover:border-blue-300 hover:shadow-md transition-all cursor-pointer h-full border-2 border-transparent">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-2 group-hover:scale-110 transition-transform">
                  <UserPlus className="w-6 h-6" />
                </div>
                <CardTitle className="text-xl">Gestión de Aspirantes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-500">
                  Ver listado completo, buscar por DNI, editar datos cargados o registrar a un aspirante manualmente.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/lottery" className="group">
            <Card className="hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer h-full border-2 border-transparent">
              <CardHeader>
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 mb-2 group-hover:scale-110 transition-transform">
                  <Gift className="w-6 h-6" />
                </div>
                <CardTitle className="text-xl">Módulo de Sorteo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-500">
                  Configura vacantes titulares y suplentes, y ejecuta el sorteo oficial con los inscritos del ciclo actual.
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      )}
    </div>
  )
}
