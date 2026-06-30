import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans">
      
      {/* Header Institucional (Navbar) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logos */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex-shrink-0">
              <Image 
                src="/logo_unca.jpg" 
                alt="Logo UNCA" 
                width={160} 
                height={60} 
                className="h-12 w-auto object-contain mix-blend-multiply"
                priority
              />
            </Link>
            <div className="hidden md:block">
              <Image 
                src="/logo-secretaria-academica.jpg" 
                alt="Secretaría Académica" 
                width={200} 
                height={60} 
                className="h-10 w-auto object-contain mix-blend-multiply"
                priority
              />
            </div>
          </div>

          {/* Botones de navegación */}
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link 
              href="/" 
              className={buttonVariants({ variant: "ghost", className: "text-blue-900 font-medium hover:bg-blue-50" })}
            >
              Inicio
            </Link>
            <Link 
              href="/login" 
              className={buttonVariants({ variant: "outline", className: "text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-800" })}
            >
              Acceso Administrativo
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-400">
            © {new Date().getFullYear()} Universidad Nacional de Catamarca. Todos los derechos reservados.
          </p>
          <p className="text-slate-500 mt-2 text-sm">
            Escuela Preuniversitaria "Fray Mamerto Esquiú" - Nivel Inicial
          </p>
        </div>
      </footer>

    </div>
  )
}
