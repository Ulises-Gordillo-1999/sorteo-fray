import { createClient } from '@/lib/supabase/server'
import { AlertCircle, ShieldAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { listUsers } from './actions'
import { UserManager } from './UserManager'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const isSuperAdmin = user?.email === 'ugordillo@unca.edu.ar'

  let initialUsers: any[] = []
  if (isSuperAdmin) {
    const res = await listUsers()
    if (res.users) {
      initialUsers = res.users
    }
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Configuración del Sistema</h1>
        <p className="text-slate-500 mt-1">Gestión de accesos y parámetros globales.</p>
      </div>

      {!isSuperAdmin ? (
        <Alert className="bg-amber-50 border-amber-200">
          <ShieldAlert className="h-5 w-5 text-amber-600" />
          <AlertTitle className="text-amber-800 text-lg">Acceso Restringido</AlertTitle>
          <AlertDescription className="text-amber-700 mt-2">
            Esta sección es exclusiva para el Super Administrador (ugordillo@unca.edu.ar). No tienes permisos para visualizar o modificar usuarios.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-6">
          <UserManager initialUsers={initialUsers} />
          
          <Alert className="bg-slate-50 border-slate-200 mt-8">
            <AlertCircle className="h-4 w-4 text-slate-600" />
            <AlertTitle className="text-slate-800">Configuración de Correos (SMTP)</AlertTitle>
            <AlertDescription className="text-slate-600 mt-2">
              El sistema está preparado para enviar correos electrónicos de confirmación mediante Nodemailer. Puedes configurar las variables de entorno `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASS` en el archivo `.env.local` de producción para activar esta funcionalidad y notificar a los tutores.
            </AlertDescription>
          </Alert>
        </div>
      )}
    </div>
  )
}
