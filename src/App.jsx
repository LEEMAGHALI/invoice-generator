
import { useState } from 'react'
import {
  LayoutDashboard,
  FileText,
  Users,
  Settings,
  Plus,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Download,
  Eye,
  Menu,
  X,
  Receipt,
  Clock,
  CheckCircle2,
  Wallet,
  ArrowLeft,
} from 'lucide-react'

import InvoiceForm from './InvoiceForm'

const stats = [
  {
    label: 'Total Revenue',
    value: '₵24,500.00',
    change: '+12.5%',
    positive: true,
    icon: Wallet,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    label: 'Total Invoices',
    value: '48',
    change: '+8.2%',
    positive: true,
    icon: FileText,
    color: 'bg-purple-50 text-purple-600',
  },
  {
    label: 'Paid Invoices',
    value: '32',
    change: '+5.4%',
    positive: true,
    icon: CheckCircle2,
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    label: 'Pending Amount',
    value: '₵6,800.00',
    change: '-2.4%',
    positive: false,
    icon: Clock,
    color: 'bg-amber-50 text-amber-600',
  },
]

const invoices = [
  {
    id: 'INV-2026-001',
    client: 'Acme Technologies',
    email: 'accounts@acme.com',
    date: 'Dec 18, 2026',
    due: 'Dec 28, 2026',
    amount: '₵3,500.00',
    status: 'Paid',
    initials: 'AT',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    id: 'INV-2026-002',
    client: 'Bright Ideas Ltd',
    email: 'hello@brightideas.com',
    date: 'Dec 17, 2026',
    due: 'Dec 25, 2026',
    amount: '₵1,850.00',
    status: 'Pending',
    initials: 'BI',
    color: 'bg-purple-100 text-purple-700',
  },
  {
    id: 'INV-2026-003',
    client: 'Sarah Johnson',
    email: 'sarah@example.com',
    date: 'Dec 15, 2026',
    due: 'Dec 22, 2026',
    amount: '₵950.00',
    status: 'Overdue',
    initials: 'SJ',
    color: 'bg-pink-100 text-pink-700',
  },
  {
    id: 'INV-2026-004',
    client: 'Creative Studio',
    email: 'billing@creative.com',
    date: 'Dec 12, 2026',
    due: 'Dec 20, 2026',
    amount: '₵2,400.00',
    status: 'Paid',
    initials: 'CS',
    color: 'bg-orange-100 text-orange-700',
  },
  {
    id: 'INV-2026-005',
    client: 'Nova Enterprises',
    email: 'finance@nova.com',
    date: 'Dec 10, 2026',
    due: 'Dec 19, 2026',
    amount: '₵1,200.00',
    status: 'Pending',
    initials: 'NE',
    color: 'bg-green-100 text-green-700',
  },
]

function App() {
  const [activeNav, setActiveNav] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showInvoiceForm, setShowInvoiceForm] = useState(false)

  const filteredInvoices = invoices.filter((invoice) =>
    `${invoice.id} ${invoice.client} ${invoice.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Invoices', icon: FileText },
    { name: 'Customers', icon: Users },
    { name: 'Settings', icon: Settings },
  ]

  const openInvoiceForm = () => {
    setShowInvoiceForm(true)
    setMobileMenu(false)
  }

  const goToDashboard = () => {
    setShowInvoiceForm(false)
    setActiveNav('Dashboard')
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800">

      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          mobileMenu ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Receipt size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Invory
              </h1>
              <p className="text-xs text-slate-400">Invoice made simple</p>
            </div>
          </a>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-slate-500 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-7">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = activeNav === item.name && !showInvoiceForm

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActiveNav(item.name)
                    setShowInvoiceForm(false)
                    setMobileMenu(false)
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-5">
          <div className="rounded-2xl bg-indigo-50 p-4">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-indigo-600">
              <Receipt size={18} />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              Need a hand?
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Create and manage your invoices with ease.
            </p>
            <button className="mt-3 text-xs font-semibold text-indigo-700">
              Learn more →
            </button>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-700">
              KM
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                Kwame Mensah
              </p>
              <p className="text-xs text-slate-400">Free Plan</p>
            </div>
            <MoreHorizontal size={19} className="text-slate-400" />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">

        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {showInvoiceForm ? 'Create Invoice' : activeNav}
              </h2>
              <p className="hidden text-xs text-slate-400 sm:block">
                Welcome back, Kwame!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            <button className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 sm:flex">
              This Month
              <ChevronDown size={16} />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">

          {showInvoiceForm ? (
            <section className="space-y-6">
              <button
                onClick={goToDashboard}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <ArrowLeft size={17} />
                Back to Dashboard
              </button>

             <InvoiceForm onBack={goToDashboard} />
            </section>
          ) : (
            <>
              {/* Welcome section */}
              <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-indigo-600">
                    Tuesday, December 22, 2026
                  </p>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                    Good morning, Kwame 👋
                  </h1>
                  <p className="mt-2 text-sm text-slate-500">
                    Here's what's happening with your business today.
                  </p>
                </div>

                <button
                  onClick={openInvoiceForm}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
                >
                  <Plus size={18} />
                  Create New Invoice
                </button>
              </section>

              {/* Stats */}
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon
                  const ChangeIcon = stat.positive
                    ? ArrowUpRight
                    : ArrowDownRight

                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-center justify-between">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                          <Icon size={21} />
                        </div>
                        <span className={`flex items-center gap-1 text-xs font-semibold ${
                          stat.positive ? 'text-emerald-600' : 'text-red-500'
                        }`}>
                          <ChangeIcon size={14} />
                          {stat.change}
                        </span>
                      </div>
                      <p className="mt-5 text-sm font-medium text-slate-500">
                        {stat.label}
                      </p>
                      <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                        {stat.value}
                      </h3>
                    </div>
                  )
                })}
              </section>

              {/* Recent invoices */}
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center md:p-6">
                  <div>
                    <h2 className="font-bold text-slate-900">Recent Invoices</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Keep track of your latest invoices.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        placeholder="Search invoices..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:w-56"
                      />
                    </div>

                    <button
                      onClick={() => setActiveNav('Invoices')}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      View all
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        <th className="px-6 py-4">Invoice</th>
                        <th className="px-6 py-4">Customer</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Due Date</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredInvoices.map((invoice) => (
                        <tr
                          key={invoice.id}
                          className="text-sm transition hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-4 font-semibold text-indigo-600">
                            {invoice.id}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${invoice.color}`}>
                                {invoice.initials}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-800">
                                  {invoice.client}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-400">
                                  {invoice.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-500">
                            {invoice.date}
                          </td>
                          <td className="px-6 py-4 text-slate-500">
                            {invoice.due}
                          </td>
                          <td className="px-6 py-4 font-semibold text-slate-800">
                            {invoice.amount}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              invoice.status === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700'
                                : invoice.status === 'Pending'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-red-50 text-red-700'
                            }`}>
                              {invoice.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              title="View invoice"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Eye size={17} />
                            </button>
                            <button
                              title="Download invoice"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Download size={17} />
                            </button>
                            <button
                              title="More options"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                              <MoreHorizontal size={17} />
                            </button>
                          </td>
                        </tr>
                      ))}

                      {filteredInvoices.length === 0 && (
                        <tr>
                          <td colSpan="7" className="px-6 py-12 text-center text-sm text-slate-400">
                            No invoices match your search.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-6 py-4 text-xs text-slate-400 sm:flex-row sm:items-center">
                  <p>Showing {filteredInvoices.length} of 48 invoices</p>
                  <button
                    onClick={() => setActiveNav('Invoices')}
                    className="font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    View all invoices →
                  </button>
                </div>
              </section>

              {/* Bottom information */}
              <section className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Quick reminder
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Stay on top of your payments.
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                      <Clock size={20} />
                    </div>
                  </div>
                  <div className="mt-5 rounded-xl bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-900">
                      2 invoices awaiting payment
                    </p>
                    <p className="mt-1 text-xs leading-5 text-amber-800">
                      Follow up with your customers to keep your cash flow healthy.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Getting started
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Make the most of your invoice workspace.
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <FileText size={20} />
                    </div>
                  </div>
                  <div className="mt-5 space-y-3">
                    {[
                      'Add your business information',
                      'Create your first invoice',
                      'Add your customer details',
                    ].map((task, index) => (
                      <div key={task} className="flex items-center gap-3 text-sm text-slate-600">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                          {index + 1}
                        </span>
                        {task}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <footer className="pb-3 text-center text-xs text-slate-400">
                © 2026 Invory. Made for simpler invoicing.
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
