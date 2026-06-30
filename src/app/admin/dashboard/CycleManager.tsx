'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { createCycle, updateCycleStatus, overrideQuota, editCycle } from './actions'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PlayCircle, PauseCircle, PlusCircle, Settings2, Users, Edit3 } from 'lucide-react'

export function CycleManager({ 
  currentCycle, 
  applicantsCount 
}: { 
  currentCycle: any | null,
  applicantsCount: number 
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [newQuota, setNewQuota] = useState(currentCycle?.max_quota || 0)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  const handleStatusChange = async (newStatus: string) => {
    setIsLoading(true)
    const res = await updateCycleStatus(currentCycle.id, newStatus)
    setIsLoading(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Estado actualizado')
    }
  }

  const handleCreateCycle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    const formData = new FormData(e.currentTarget)
    const res = await createCycle(formData)
    setIsLoading(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Ciclo creado exitosamente')
      setIsDialogOpen(false)
    }
  }

  const handleEditCycle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!currentCycle) return
    setIsLoading(true)
    const formData = new FormData(e.currentTarget)
    const res = await editCycle(currentCycle.id, formData)
    setIsLoading(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Ciclo actualizado exitosamente')
      setIsEditDialogOpen(false)
    }
  }

  const handleOverrideQuota = async () => {
    setIsLoading(true)
    const res = await overrideQuota(currentCycle.id, newQuota)
    setIsLoading(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Cupo actualizado')
    }
  }

  const statusMap: Record<string, { label: string, color: string }> = {
    'draft': { label: 'Borrador', color: 'bg-slate-200 text-slate-800' },
    'open': { label: 'Abierto', color: 'bg-green-100 text-green-800' },
    'closed': { label: 'Cerrado', color: 'bg-red-100 text-red-800' },
    'published': { label: 'Resultados Públicos', color: 'bg-emerald-100 text-emerald-800' },
    'archived': { label: 'Archivado', color: 'bg-slate-800 text-slate-200' },
  }

  return (
    <div className="space-y-6">
      {!currentCycle ? (
        <Card className="border-dashed border-2">
          <CardHeader className="text-center pb-8 pt-12">
            <PlusCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <CardTitle>No hay ningún ciclo activo</CardTitle>
            <CardDescription>Crea un nuevo ciclo de sorteo para comenzar a recibir inscripciones.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-12">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger render={<Button size="lg" />}>
                Crear Nuevo Ciclo
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nuevo Ciclo de Sorteo</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateCycle} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>Año de Ingreso</Label>
                    <Input name="year" type="number" defaultValue={new Date().getFullYear() + 1} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Cupo Máximo Esperado</Label>
                    <Input name="max_quota" type="number" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Fecha de Apertura (opcional)</Label>
                    <Input name="start_date" type="datetime-local" />
                  </div>
                  <div className="space-y-2">
                    <Label>Fecha de Cierre (opcional)</Label>
                    <Input name="end_date" type="datetime-local" />
                  </div>
                  <div className="space-y-2">
                    <Label>Fecha de Sorteo (opcional)</Label>
                    <Input name="lottery_date" type="datetime-local" />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    Guardar Ciclo
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle className="text-2xl">Ciclo {currentCycle.year}</CardTitle>
                <CardDescription>Gestiona el estado y cupos del ciclo actual.</CardDescription>
              </div>
              <Badge className={statusMap[currentCycle.status]?.color || ''}>
                {statusMap[currentCycle.status]?.label}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 mt-4">
                {currentCycle.status === 'draft' && (
                  <Button onClick={() => handleStatusChange('open')} disabled={isLoading} className="bg-green-600 hover:bg-green-700 text-white">
                    <PlayCircle className="w-4 h-4 mr-2" /> Abrir Inscripciones
                  </Button>
                )}
                {currentCycle.status === 'open' && (
                  <Button onClick={() => handleStatusChange('closed')} disabled={isLoading} variant="destructive">
                    <PauseCircle className="w-4 h-4 mr-2" /> Cerrar Inscripciones
                  </Button>
                )}
                {(currentCycle.status === 'closed' || currentCycle.status === 'open') && (
                  <Button onClick={() => handleStatusChange('draft')} disabled={isLoading} variant="outline">
                    Pausar (Mover a Borrador)
                  </Button>
                )}
                {currentCycle.status === 'closed' && (
                  <Button onClick={() => handleStatusChange('published')} disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    Publicar Resultados
                  </Button>
                )}
                {currentCycle.status === 'published' && (
                  <Button onClick={() => handleStatusChange('closed')} disabled={isLoading} variant="secondary">
                    Ocultar Resultados
                  </Button>
                )}
                <Button onClick={() => handleStatusChange('archived')} disabled={isLoading} variant="secondary">
                  Archivar Ciclo
                </Button>
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogTrigger render={<Button variant="outline" />}>
                    <Edit3 className="w-4 h-4 mr-2" /> Editar Ciclo
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Editar Ciclo {currentCycle.year}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleEditCycle} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Cupo Máximo Esperado</Label>
                        <Input name="max_quota" type="number" defaultValue={currentCycle.max_quota} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Fecha de Apertura (opcional)</Label>
                        <Input name="start_date" type="datetime-local" defaultValue={currentCycle.start_date ? new Date(currentCycle.start_date).toISOString().slice(0, 16) : ''} />
                      </div>
                      <div className="space-y-2">
                        <Label>Fecha de Cierre (opcional)</Label>
                        <Input name="end_date" type="datetime-local" defaultValue={currentCycle.end_date ? new Date(currentCycle.end_date).toISOString().slice(0, 16) : ''} />
                      </div>
                      <div className="space-y-2">
                        <Label>Fecha de Sorteo (opcional)</Label>
                        <Input name="lottery_date" type="datetime-local" defaultValue={currentCycle.lottery_date ? new Date(currentCycle.lottery_date).toISOString().slice(0, 16) : ''} />
                      </div>
                      <Button type="submit" className="w-full" disabled={isLoading}>
                        Guardar Cambios
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-500" />
                Control de Cupos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-slate-900">{applicantsCount}</div>
                <div className="text-sm text-slate-500 mt-1">Inscripciones actuales</div>
              </div>
              
              <div className="space-y-4 pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Cupo Máximo Configurado</span>
                  <span className="font-bold">{currentCycle.max_quota}</span>
                </div>
                
                <Dialog>
                  <DialogTrigger render={<Button variant="outline" size="sm" className="w-full" />}>
                    <Settings2 className="w-4 h-4 mr-2" /> Override Cupo
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Modificar Cupo Máximo</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Nuevo Cupo Máximo</Label>
                        <Input 
                          type="number" 
                          value={newQuota} 
                          onChange={(e) => setNewQuota(parseInt(e.target.value))} 
                        />
                      </div>
                      <Button onClick={handleOverrideQuota} disabled={isLoading} className="w-full">
                        Guardar Cambio
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
