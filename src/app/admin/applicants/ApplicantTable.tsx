'use client'

import { useState } from 'react'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Eye, Trash2, Loader2, Image as ImageIcon, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { deleteApplicant, getDniUrls, updateValidationStatus } from './actions'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export function ApplicantTable({ applicants, cycleId }: { applicants: any[], cycleId: string }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState<string | null>(null)
  
  // DNI Viewer state
  const [isDniModalOpen, setIsDniModalOpen] = useState(false)
  const [dniUrls, setDniUrls] = useState<{front: string | null, back: string | null}>({ front: null, back: null })
  const [viewingApplicant, setViewingApplicant] = useState<any | null>(null)
  const [isLoadingImages, setIsLoadingImages] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null)

  const filteredApplicants = applicants.filter(a => 
    a.dni.includes(searchTerm) || 
    a.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.first_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este aspirante? Esta acción no se puede deshacer y su número de sorteo se perderá.')) return
    
    setIsLoading(id)
    const res = await deleteApplicant(id)
    setIsLoading(null)
    
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Aspirante eliminado')
    }
  }

  const handleViewDnis = async (applicant: any) => {
    setViewingApplicant(applicant)
    setIsDniModalOpen(true)
    setIsLoadingImages(true)
    setDniUrls({ front: null, back: null })
    
    try {
      const urls = await getDniUrls(applicant.dni_front_url, applicant.dni_back_url)
      if (urls.error) throw new Error(urls.error)
      setDniUrls({ front: urls.frontUrl, back: urls.backUrl })
    } catch (err: any) {
      toast.error('No se pudieron cargar las imágenes')
    } finally {
      setIsLoadingImages(false)
    }
  }

  const handleUpdateValidationStatus = async (status: 'approved' | 'rejected') => {
    if (!viewingApplicant) return
    setIsValidating(true)
    const res = await updateValidationStatus(viewingApplicant.id, status)
    setIsValidating(false)
    
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success(`DNI ${status === 'approved' ? 'Aprobado' : 'Rechazado'}`)
      setIsDniModalOpen(false)
    }
  }

  return (
    <div>
      <div className="p-4 border-b border-slate-200">
        <Input 
          placeholder="Buscar por DNI o Apellido..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-20 text-center font-bold">N° Sorteo</TableHead>
              <TableHead>DNI</TableHead>
              <TableHead>Aspirante</TableHead>
              <TableHead>Tutor / Contacto</TableHead>
              <TableHead>Validación</TableHead>
              <TableHead>Sorteo</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredApplicants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  No se encontraron aspirantes.
                </TableCell>
              </TableRow>
            ) : (
              filteredApplicants.map((applicant) => (
                <TableRow key={applicant.id}>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="font-bold text-blue-700 bg-blue-50 border-blue-200 text-sm px-2 py-1">
                      {applicant.lottery_number}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium text-slate-700">{applicant.dni}</TableCell>
                  <TableCell>
                    <div className="font-semibold text-slate-900">{applicant.last_name}, {applicant.first_name}</div>
                    <div className="text-xs text-slate-500">Nac: {applicant.birth_date}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-slate-700">{applicant.parent_name}</div>
                    <div className="text-xs text-slate-500">{applicant.parent_phone}</div>
                  </TableCell>
                  <TableCell>
                    {applicant.validation_status === 'pending' && <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Pendiente</Badge>}
                    {applicant.validation_status === 'approved' && <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Aprobado</Badge>}
                    {applicant.validation_status === 'rejected' && <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rechazado</Badge>}
                  </TableCell>
                  <TableCell>
                    {applicant.status === 'registered' && <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100">Registrado</Badge>}
                    {applicant.status === 'titular' && <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Titular</Badge>}
                    {applicant.status === 'suplente' && <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Suplente</Badge>}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="icon"
                        title="Ver DNIs adjuntos"
                        onClick={() => handleViewDnis(applicant)}
                      >
                        <ImageIcon className="w-4 h-4 text-slate-600" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
                        title="Eliminar"
                        disabled={isLoading === applicant.id}
                        onClick={() => handleDelete(applicant.id)}
                      >
                        {isLoading === applicant.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* DNI Modal */}
      <Dialog open={isDniModalOpen} onOpenChange={setIsDniModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Documentación Adjunta</DialogTitle>
            <DialogDescription>
              {viewingApplicant?.last_name}, {viewingApplicant?.first_name} - DNI: {viewingApplicant?.dni}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-center">Frente del DNI</h4>
              <div className="bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center min-h-[250px] border">
                {isLoadingImages ? (
                  <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                ) : dniUrls.front ? (
                  <img 
                    src={dniUrls.front} 
                    alt="DNI Frente" 
                    className="w-full h-auto object-contain max-h-[400px] cursor-pointer hover:opacity-90 transition-opacity" 
                    onClick={() => setEnlargedImage(dniUrls.front)}
                  />
                ) : (
                  <span className="text-slate-400">Imagen no disponible</span>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-center">Dorso del DNI</h4>
              <div className="bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center min-h-[250px] border">
                {isLoadingImages ? (
                  <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                ) : dniUrls.back ? (
                  <img 
                    src={dniUrls.back} 
                    alt="DNI Dorso" 
                    className="w-full h-auto object-contain max-h-[400px] cursor-pointer hover:opacity-90 transition-opacity" 
                    onClick={() => setEnlargedImage(dniUrls.back)}
                  />
                ) : (
                  <span className="text-slate-400">Imagen no disponible</span>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="sm:justify-end gap-2 mt-4 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              disabled={isValidating || isLoadingImages}
              onClick={() => handleUpdateValidationStatus('rejected')}
            >
              {isValidating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <X className="w-4 h-4 mr-2" />}
              Rechazar DNI
            </Button>
            <Button
              type="button"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={isValidating || isLoadingImages}
              onClick={() => handleUpdateValidationStatus('approved')}
            >
              {isValidating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
              Aprobar DNI
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enlarged Image Modal */}
      <Dialog open={!!enlargedImage} onOpenChange={(open) => !open && setEnlargedImage(null)}>
        <DialogContent 
          showCloseButton={false}
          className="max-w-[95vw] sm:max-w-[95vw] h-[95vh] w-full bg-transparent border-none shadow-none p-0 flex justify-center items-center"
        >
          <DialogTitle className="sr-only">Imagen Ampliada</DialogTitle>
          <div className="relative w-full h-full flex justify-center items-center">
            <Button
              variant="outline"
              size="icon"
              className="absolute top-4 right-4 z-50 rounded-full bg-white/50 hover:bg-white/90"
              onClick={() => setEnlargedImage(null)}
            >
              <X className="w-6 h-6 text-black" />
            </Button>
            {enlargedImage && (
              <img 
                src={enlargedImage} 
                alt="Imagen Ampliada" 
                className="w-full h-full object-contain rounded-xl drop-shadow-2xl" 
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
