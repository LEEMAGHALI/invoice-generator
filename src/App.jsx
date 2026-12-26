
import InvoiceForm from './InvoiceForm'

function App() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <span className="text-xl font-bold">I</span>
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Invory
            </h1>
            <p className="text-xs text-slate-500">
              Simple invoicing for everyone
            </p>
          </div>
        </header>

        <InvoiceForm />
        
        <footer className="mt-10 pb-5 text-center text-xs text-slate-400">
          © 2026 Invory. Made for simpler invoicing.
        </footer>
      </div>
    </main>
  )
}

export default App
