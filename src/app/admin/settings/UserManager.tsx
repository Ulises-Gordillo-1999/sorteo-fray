'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { createUserAccount, deleteUserAccount } from './actions'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Trash2, UserPlus, ShieldAlert, Loader2 } from 'lucide-react'
import { format } from 'date-fns'

export function UserManager({ initialUsers }: { initialUsers: any[] }) {
  const [users, setUsers] = useState(initialUsers)
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  
  // This state is just to force a re-render/refetch logic if we wanted, 
  // but next/cache revalidatePath usually handles it by reloading the route data.
  // We'll manage optimistic updates for better UX.

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsCreating(true)
    const formData = new FormData(e.currentTarget)
    
    const res = await createUserAccount(formData)
    
    if (res.error) {
      toast.error(res.error)
      setIsCreating(false)
    } else {
      toast.success('Usuario operador creado exitosamente')
      // Next.js will revalidate the path and refresh the page props shortly
      // but we can manually reset form here
      ;(e.target as HTMLFormElement).reset()
      setIsCreating(false)
    }
  }

  const handleDeleteUser = async (id: string, email: string) => {
    if (email === 'ugordillo@unca.edu.ar') {
      toast.error('No puedes eliminar tu propia cuenta de SuperAdmin.')
      return
    }

    if (!confirm(`¿Estás seguro de que deseas revocar el acceso a ${email}?`)) return
    
    setIsLoading(id)
    const res = await deleteUserAccount(id)
    setIsLoading(null)
    
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Usuario eliminado')
      setUsers(users.filter(u => u.id !== id))
    }
  }

  return (
    <Card className="border-blue-100 shadow-md">
      <CardHeader className="bg-blue-50/50 border-b border-blue-100 pb-6 rounded-t-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-blue-900 flex items-center">
              <ShieldAlert className="w-5 h-5 mr-2 text-blue-600" />
              Gestión de Operadores (SuperAdmin)
            </CardTitle>
            <CardDescription className="text-blue-700/70 mt-1">
              Crea o elimina accesos para el personal administrativo.
            </CardDescription>
          </div>
          
          <Dialog>
            <DialogTrigger render={<Button className="bg-blue-600 hover:bg-blue-700" />}>
              <UserPlus className="w-4 h-4 mr-2" /> Nuevo Operador
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crear cuenta de operador</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateUser} className="space-y-4 pt-4">
                <div className="bg-amber-50 text-amber-800 text-sm p-3 rounded-md border border-amber-200">
                  El correo debe pertenecer obligatoriamente al dominio <strong>@unca.edu.ar</strong> para que el sistema le permita entrar.
                </div>
                <div className="space-y-2">
                  <Label>Correo Institucional</Label>
                  <Input 
                    name="email" 
                    type="email" 
                    placeholder="ejemplo@unca.edu.ar"
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contraseña (Min 6 caracteres)</Label>
                  <Input 
                    name="password" 
                    type="password" 
                    placeholder="******"
                    required 
                    minLength={6}
                  />
                </div>
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isCreating}>
                  {isCreating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Crear Usuario
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-medium">Correo Electrónico</th>
                <th className="px-6 py-3 font-medium">Fecha de Creación</th>
                <th className="px-6 py-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {user.email}
                    {user.email === 'ugordillo@unca.edu.ar' && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        SuperAdmin
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {format(new Date(user.created_at), 'dd/MM/yyyy HH:mm')}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
                      title="Eliminar acceso"
                      disabled={isLoading === user.id || user.email === 'ugordillo@unca.edu.ar'}
                      onClick={() => handleDeleteUser(user.id, user.email)}
                    >
                      {isLoading === user.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </Button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                    No hay usuarios registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
