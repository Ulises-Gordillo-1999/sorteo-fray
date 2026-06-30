'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { applicantSchema, type ApplicantSchemaType } from '@/lib/validations'
import { createClient } from '@/lib/supabase/client'
import { submitRegistration } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertCircle, CheckCircle2, UploadCloud, Loader2 } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { toast } from 'sonner'
import { Card } from '@/components/ui/card'

export default function RegistrationForm({ cycleId }: { cycleId: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successData, setSuccessData] = useState<{ applicantName: string, lotteryNumber: number } | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  
  const [dniFrontFile, setDniFrontFile] = useState<File | null>(null)
  const [dniBackFile, setDniBackFile] = useState<File | null>(null)

  const supabase = createClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApplicantSchemaType>({
    resolver: zodResolver(applicantSchema),
  })

  const uploadFile = async (file: File, path: string) => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${path}-${Math.random()}.${fileExt}`
    
    const { data, error } = await supabase.storage
      .from('dni_images')
      .upload(`cycle-${cycleId}/${fileName}`, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      console.error('Upload error:', error)
      throw new Error(`Error subiendo la imagen: ${error.message}`)
    }

    return data.path
  }

  const onSubmit = async (data: ApplicantSchemaType) => {
    try {
      setServerError(null)
      setIsSubmitting(true)

      if (!dniFrontFile || !dniBackFile) {
        setServerError('Debes adjuntar ambas fotos del DNI (frente y dorso).')
        setIsSubmitting(false)
        return
      }

      toast.info('Subiendo documentos...')

      // 1. Upload images
      const frontPath = await uploadFile(dniFrontFile, `${data.dni}-front`)
      const backPath = await uploadFile(dniBackFile, `${data.dni}-back`)

      data.dni_front_url = frontPath
      data.dni_back_url = backPath

      toast.info('Procesando inscripción...')

      // 2. Submit data to server action
      const result = await submitRegistration(data, cycleId)

      if (result.error) {
        setServerError(result.error)
        toast.error('Error en el registro')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else if (result.success && result.lotteryNumber) {
        setSuccessData({
          applicantName: result.applicantName!,
          lotteryNumber: result.lotteryNumber
        })
        toast.success('¡Inscripción completada con éxito!')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }

    } catch (err: any) {
      setServerError(err.message || 'Ocurrió un error inesperado.')
      toast.error('Error en el registro')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (successData) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600 shadow-lg shadow-green-100">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-4">¡Inscripción Exitosa!</h2>
        <p className="text-lg text-slate-600 mb-8 max-w-xl mx-auto">
          El aspirante <strong>{successData.applicantName}</strong> ha sido registrado correctamente para participar en el sorteo.
        </p>
        
        <Card className="max-w-sm mx-auto bg-slate-900 text-white border-0 shadow-2xl p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 rounded-full bg-blue-500 opacity-20 blur-2xl"></div>
          <h3 className="text-slate-300 font-medium mb-2 relative z-10">Tu Número de Sorteo</h3>
          <div className="text-6xl font-black text-blue-400 relative z-10 tracking-tighter">
            #{successData.lotteryNumber}
          </div>
        </Card>

        <Alert className="bg-blue-50 border-blue-100 max-w-2xl mx-auto text-left">
          <AlertCircle className="h-5 w-5 text-blue-600" />
          <AlertTitle className="text-blue-800 font-semibold">Información Importante</AlertTitle>
          <AlertDescription className="text-blue-700 mt-2">
            Hemos enviado un correo electrónico de confirmación con este número. Por favor, guárdalo de forma segura, ya que <strong>será indispensable para verificar los resultados del sorteo</strong>.
          </AlertDescription>
        </Alert>

        <Button onClick={() => window.location.href = '/'} className="mt-8 bg-slate-900 text-white hover:bg-slate-800">
          Volver al Inicio
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      
      {serverError && (
        <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-800">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error de Registro</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      {/* Sección: Datos del Aspirante */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 border-b pb-2 mb-4">Datos del Aspirante</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="first_name">Nombres</Label>
            <Input id="first_name" {...register('first_name')} className={errors.first_name ? "border-red-500" : ""} />
            {errors.first_name && <p className="text-sm text-red-500">{errors.first_name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="last_name">Apellidos</Label>
            <Input id="last_name" {...register('last_name')} className={errors.last_name ? "border-red-500" : ""} />
            {errors.last_name && <p className="text-sm text-red-500">{errors.last_name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="dni">DNI (Sin puntos)</Label>
            <Input id="dni" placeholder="Ej. 12345678" {...register('dni')} className={errors.dni ? "border-red-500" : ""} />
            {errors.dni && <p className="text-sm text-red-500">{errors.dni.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="birth_date">Fecha de Nacimiento</Label>
            <Input id="birth_date" type="date" {...register('birth_date')} className={errors.birth_date ? "border-red-500" : ""} />
            {errors.birth_date && <p className="text-sm text-red-500">{errors.birth_date.message}</p>}
          </div>
        </div>
      </div>

      {/* Sección: Datos del Tutor */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 border-b pb-2 mb-4">Datos del Padre/Madre o Tutor</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="parent_name">Nombre Completo del Tutor</Label>
            <Input id="parent_name" {...register('parent_name')} className={errors.parent_name ? "border-red-500" : ""} />
            {errors.parent_name && <p className="text-sm text-red-500">{errors.parent_name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="parent_phone">Teléfono de Contacto</Label>
            <Input id="parent_phone" placeholder="Ej. 3834123456" {...register('parent_phone')} className={errors.parent_phone ? "border-red-500" : ""} />
            {errors.parent_phone && <p className="text-sm text-red-500">{errors.parent_phone.message}</p>}
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="parent_email">Correo Electrónico (Donde enviaremos el número de sorteo)</Label>
            <Input id="parent_email" type="email" placeholder="ejemplo@correo.com" {...register('parent_email')} className={errors.parent_email ? "border-red-500" : ""} />
            {errors.parent_email && <p className="text-sm text-red-500">{errors.parent_email.message}</p>}
          </div>
        </div>
      </div>

      {/* Sección: Documentación */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 border-b pb-2 mb-4">Documentación Adjunta</h3>
        <p className="text-sm text-slate-500 mb-4">Adjunta fotos claras y legibles del DNI del aspirante en formato imagen (JPG, PNG).</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>DNI (Frente)</Label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors">
              <UploadCloud className="w-8 h-8 mx-auto text-slate-400 mb-2" />
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setDniFrontFile(e.target.files?.[0] || null)}
                className="text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer w-full" 
              />
              {dniFrontFile && <p className="text-xs text-green-600 mt-2 font-medium">Archivo seleccionado: {dniFrontFile.name}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label>DNI (Dorso)</Label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors">
              <UploadCloud className="w-8 h-8 mx-auto text-slate-400 mb-2" />
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setDniBackFile(e.target.files?.[0] || null)}
                className="text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer w-full" 
              />
              {dniBackFile && <p className="text-xs text-green-600 mt-2 font-medium">Archivo seleccionado: {dniBackFile.name}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t">
        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full sm:w-auto px-8 py-6 text-lg rounded-xl bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Procesando Inscripción...
            </>
          ) : (
            'Finalizar y Obtener Número de Sorteo'
          )}
        </Button>
      </div>

    </form>
  )
}
