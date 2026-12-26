
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  FileText,
  Download,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Plus,
} from 'lucide-react'

import {
  getInvoices,
  updateInvoice,
  deleteInvoice,
} from '../utils/storage'

import { generateInvoicePDF } from '../generateInvoicePDF'

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency: 'GHS',
  }).format(Number(amount || 0))

const formatDate = (date) => {
  if (!date) return '—'

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const getInvoiceStatus = (invoice) => {
  if (invoice.status === 'paid') return 'Paid'

  const dueDate = invoice.formData?.dueDate || invoice.dueDate

  if (dueDate) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const due = new Date(`${dueDate}T00:00:00`)

    if (due < today) return 'Overdue'
  }

  return 'Unpaid'
}

export default function Invoices({ onCreateInvoice }) {
  const [invoices, setInvoices] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [downloadingId, setDownloadingId] = useState(null)

  const loadInvoices = () => {
    setInvoices(getInvoices())
  }

  useEffect(() => {
    loadInvoices()
  }, [])

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const number = invoice.formData?.invoiceNumber || ''
      const customer = invoice.formData?.customerName || ''
      const status = getInvoiceStatus(invoice)

      const matchesSearch =
        `${number} ${customer}`.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || status === filter

      return matchesSearch && matchesFilter
    })
  }, [invoices, search, filter])

  const handleStatusChange = (invoice) => {
    const newStatus = invoice.status === 'paid' ? 'unpaid' : 'paid'

    try {
      updateInvoice(invoice.id, { status: newStatus })
      loadInvoices()
    } catch (error) {
      alert(error.message || 'Unable to update invoice status.')
    }
  }

  const handleDelete = (invoice) => {
    const number = invoice.formData?.invoiceNumber || 'this invoice'

    if (!window.confirm(`Are you sure you want to delete ${number}?`)) {
      return
    }

    try {
      deleteInvoice(invoice.id)
      loadInvoices()
    } catch (error) {
      alert(error.message || 'Unable to delete invoice.')
    }
  }

  const handleDownload = async (invoice) => {
    setDownloadingId(invoice.id)

    try {
      await generateInvoicePDF({
        formData: invoice.formData,
        logo: invoice.logo,
        items: invoice.items,
        subtotal: invoice.subtotal,
        taxRate: invoice.taxRate,
        taxAmount: invoice.taxAmount,
        discountAmount: invoice.discountAmount,
        total: invoice.total,
      })
    } catch (error) {
      console.error('PDF download failed:', error)
      alert('Unable to download this invoice. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  const paidCount = invoices.filter(
    (invoice) => invoice.status === 'paid'
  ).length

  const unpaidCount = invoices.filter(
    (invoice) => getInvoiceStatus(invoice) === 'Unpaid'
  ).length

  const overdueCount = invoices.filter(
    (invoice) => getInvoiceStatus(invoice) === 'Overdue'
  ).length

  const statusStyle = (status) => {
    if (status === 'Paid') return 'bg-emerald-50 text-emerald-700'
    if (status === 'Overdue') return 'bg-red-50 text-red-700'
    return 'bg-amber-50 text-amber-700'
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            All Invoices
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage, track and download your invoices.
          </p>
        </div>

        <button
          onClick={onCreateInvoice}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Invoice
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Paid</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {paidCount}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Unpaid</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {unpaidCount}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <AlertCircle size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Overdue</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {overdueCount}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice list */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Invoice Records</h2>
            <p className="mt-1 text-xs text-slate-400">
              {invoices.length} saved invoice{invoices.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search invoices..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
            >
              <option>All</option>
              <option>Paid</option>
              <option>Unpaid</option>
              <option>Overdue</option>
            </select>

            <button
              onClick={loadInvoices}
              title="Refresh invoices"
              className="flex items-center justify-center rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {filteredInvoices.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
              <FileText size={30} />
            </div>

            <h3 className="mt-5 font-bold text-slate-900">
              {invoices.length === 0
                ? 'No invoices yet'
                : 'No matching invoices'}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {invoices.length === 0
                ? 'Create your first invoice and it will appear here.'
                : 'Try changing your search or filter.'}
            </p>

            {invoices.length === 0 && (
              <button
                onClick={onCreateInvoice}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Create your first invoice
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Invoice</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Issue Date</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((invoice) => {
                  const details = invoice.formData || {}
                  const status = getInvoiceStatus(invoice)

                  return (
                    <tr
                      key={invoice.id}
                      className="text-sm hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 font-semibold text-indigo-600">
                        {details.invoiceNumber || 'Untitled'}
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {details.customerName || 'Unknown customer'}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {details.customerEmail || 'No email'}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-slate-500">
                        {formatDate(details.issueDate)}
                      </td>

                      <td className="px-6 py-4 text-slate-500">
                        {formatDate(details.dueDate)}
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {formatCurrency(invoice.total)}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(status)}`}>
                          {status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDownload(invoice)}
                            disabled={downloadingId === invoice.id}
                            title="Download PDF"
                            className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                          >
                            <Download size={17} />
                          </button>

                          <button
                            onClick={() => handleStatusChange(invoice)}
                            title={invoice.status === 'paid' ? 'Mark as unpaid' : 'Mark as paid'}
                            className="rounded-lg p-2 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"
                          >
                            <CheckCircle2 size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(invoice)}
                            title="Delete invoice"
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-400">
          Showing {filteredInvoices.length} of {invoices.length} invoices
        </div>
      </section>
    </div>
  )
}
