'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import * as XLSX from 'xlsx'

interface Applicant {
  id: string
  first_name: string
  last_name: string
  dni: string
  status: string
  lottery_position: number | null
}

export function HistoryClient({ 
  cycle, 
  applicants 
}: { 
  cycle: any
  applicants: Applicant[] 
}) {
  const registrados = applicants.filter(a => a.status === 'registered' || a.status === 'titular' || a.status === 'suplente' || a.status === 'pending')
  const titulares = applicants.filter(a => a.status === 'titular').sort((a, b) => (a.lottery_position || 0) - (b.lottery_position || 0))
  const suplentes = applicants.filter(a => a.status === 'suplente').sort((a, b) => (a.lottery_position || 0) - (b.lottery_position || 0))

  const exportToExcel = (data: Applicant[], filename: string) => {
    const formattedData = data.map((item, index) => ({
      'Orden / Posición': item.lottery_position || index + 1,
      'DNI': item.dni,
      'Apellido': item.last_name,
      'Nombre': item.first_name,
      'Estado': item.status.toUpperCase()
    }))

    const ws = XLSX.utils.json_to_sheet(formattedData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Resultados')
    XLSX.writeFile(wb, `${filename}_Ciclo_${cycle.year}.xlsx`)
  }

  const renderTable = (data: Applicant[], isWinnerTable: boolean = false) => {
    if (data.length === 0) {
      return (
        <div className="text-center py-12 text-slate-500 bg-white rounded-lg border border-slate-200">
          No hay registros en esta categoría.
        </div>
      )
    }

    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">#</th>
                <th className="px-6 py-4">Apellido y Nombre</th>
                <th className="px-6 py-4">DNI</th>
                {isWinnerTable && <th className="px-6 py-4">Orden</th>}
                <th className="px-6 py-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((applicant, index) => (
                <tr key={applicant.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-slate-500 font-medium">{index + 1}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {applicant.last_name}, {applicant.first_name}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{applicant.dni}</td>
                  {isWinnerTable && (
                    <td className="px-6 py-4 font-bold text-blue-600">
                      {applicant.lottery_position}
                    </td>
                  )}
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      applicant.status === 'titular' ? 'bg-green-100 text-green-700' :
                      applicant.status === 'suplente' ? 'bg-amber-100 text-amber-700' :
                      applicant.status === 'registered' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {applicant.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="todos" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6 bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="todos" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Todos los Inscriptos ({registrados.length})
          </TabsTrigger>
          <TabsTrigger value="titulares" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Titulares ({titulares.length})
          </TabsTrigger>
          <TabsTrigger value="suplentes" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Suplentes ({suplentes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="todos" className="space-y-4">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => exportToExcel(registrados, 'Todos_Los_Inscriptos')}>
              <Download className="w-4 h-4 mr-2" /> Exportar a Excel
            </Button>
          </div>
          {renderTable(registrados)}
        </TabsContent>

        <TabsContent value="titulares" className="space-y-4">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => exportToExcel(titulares, 'Titulares')}>
              <Download className="w-4 h-4 mr-2" /> Exportar a Excel
            </Button>
          </div>
          {renderTable(titulares, true)}
        </TabsContent>

        <TabsContent value="suplentes" className="space-y-4">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => exportToExcel(suplentes, 'Suplentes')}>
              <Download className="w-4 h-4 mr-2" /> Exportar a Excel
            </Button>
          </div>
          {renderTable(suplentes, true)}
        </TabsContent>
      </Tabs>
    </div>
  )
}
