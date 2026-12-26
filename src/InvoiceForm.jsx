import { useState } from 'react'
import {
  Building2,
  UserRound,
  CalendarDays,
  Upload,
  Plus,
  Trash2,
  Download,
  FileText,
} from 'lucide-react'

import { generateInvoicePDF } from './generateInvoicePDF'
import {
  saveInvoice,
  saveSettings,
  getSettings,
} from './utils/storage'

const initialFormData = {
  businessName: '',
  businessEmail: '',
  businessPhone: '',
  businessAddress: '',
  customerName: '',
  customerEmail: '',
  customerAddress: '',
  invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: '',
}

// Load previously saved business details
const loadInitialFormData = () => {
  const settings = getSettings()

  return {
    ...initialFormData,
    businessName: settings.businessName || '',
    businessEmail: settings.businessEmail || '',
    businessPhone: settings.businessPhone || '',
    businessAddress: settings.businessAddress || '',
  }
}

const createItem = () => ({
  id: crypto.randomUUID(),
  description: '',
  quantity: 1,
  unitPrice: 0,
})

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency: 'GHS',
  }).format(Number(amount || 0))

export default function InvoiceForm() {
  const [formData, setFormData] = useState(loadInitialFormData)
  const [logo, setLogo] = useState(() => getSettings().logo || '')
  const [items, setItems] = useState([createItem()])
  const [taxRate, setTaxRate] = useState(0)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [savedInvoiceId, setSavedInvoiceId] = useState(null)

  // Save business details for future invoices
  const rememberBusinessDetails = () => {
    saveSettings({
      businessName: formData.businessName,
      businessEmail: formData.businessEmail,
      businessPhone: formData.businessPhone,
      businessAddress: formData.businessAddress,
      logo,
    })
  }

  // Update invoice details
  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Upload and store logo as a data URL
  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Please select an image smaller than 2MB.')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setLogo(reader.result)
    }

    reader.onerror = () => {
      alert('Unable to read the logo image.')
    }

    reader.readAsDataURL(file)
  }

  // Update invoice item
  const handleItemChange = (id, field, value) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, [field]: value }
          : item
      )
    )
  }

  // Add invoice item
  const addItem = () => {
    setItems((previous) => [...previous, createItem()])
  }

  // Remove invoice item
  const removeItem = (id) => {
    setItems((previous) => {
      if (previous.length === 1) return previous

      return previous.filter((item) => item.id !== id)
    })
  }

  // Calculate subtotal
  const subtotal = items.reduce((sum, item) => {
    const quantity = Math.max(0, Number(item.quantity) || 0)
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0)

    return sum + quantity * unitPrice
  }, 0)

  // Calculate tax
  const safeTaxRate = Math.max(0, Number(taxRate) || 0)
  const taxAmount = subtotal * (safeTaxRate / 100)

  // Calculate discount
  const safeDiscount = Math.min(
    subtotal + taxAmount,
    Math.max(0, Number(discountAmount) || 0)
  )

  // Calculate total
  const total = subtotal + taxAmount - safeDiscount

  // Validate invoice
  const validateInvoice = () => {
    if (!formData.businessName.trim()) {
      alert('Please enter your business name.')
      return false
    }

    if (!formData.customerName.trim()) {
      alert('Please enter the customer name.')
      return false
    }

    if (!items.some((item) => item.description.trim())) {
      alert('Please add at least one invoice item.')
      return false
    }

    return true
  }

  // Save invoice to local storage
  const handleSaveInformation = () => {
    if (!validateInvoice()) return

    try {
      const invoice = saveInvoice({
        id: savedInvoiceId || crypto.randomUUID(),

        formData: { ...formData },

        logo,

        items: items.map((item) => ({
          ...item,
          quantity: Number(item.quantity) || 0,
          unitPrice: Number(item.unitPrice) || 0,
        })),

        subtotal,
        taxRate: safeTaxRate,
        taxAmount,
        discountAmount: safeDiscount,
        total,

        status: 'unpaid',
      })

      setSavedInvoiceId(invoice.id)

      // Remember business details for future invoices
      rememberBusinessDetails()

      alert('Invoice saved successfully!')
    } catch (error) {
      console.error('Invoice saving failed:', error)

      alert(error.message || 'Unable to save invoice.')
    }
  }

  // Generate and download PDF
  const handleDownloadPDF = async () => {
    if (!validateInvoice()) return

    setIsGenerating(true)

    try {
      await generateInvoicePDF({
        formData,
        logo,
        items,
        subtotal,
        taxRate: safeTaxRate,
        taxAmount,
        discountAmount: safeDiscount,
        total,
      })

      // Remember business details after successful PDF generation
      rememberBusinessDetails()
    } catch (error) {
      console.error('PDF generation failed:', error)

      alert(
        'Unable to generate the invoice PDF. Please try again.'
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

  const sectionClass =
    'rounded-2xl border border-slate-200 bg-white p-5 sm:p-7'

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Create New Invoice
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Enter your details and create a professional invoice.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700">
            <FileText size={18} />
            {formData.invoiceNumber}
          </div>
        </div>

        <div className="space-y-6">

          {/* Business Information */}
          <section className={sectionClass}>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Building2 size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Business Information
                </h2>
                <p className="text-sm text-slate-500">
                  Add your business details.
                </p>
              </div>
            </div>

            {/* Logo Upload */}
            <div className="mb-6">
              <label className="text-sm font-semibold text-slate-700">
                Business Logo
              </label>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                {logo ? (
                  <img
                    src={logo}
                    alt="Business logo preview"
                    className="h-20 w-20 rounded-xl border border-slate-200 object-contain p-2"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                    <Building2 size={28} />
                  </div>
                )}

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                  <Upload size={17} />
                  Upload Logo

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Business Name *
                </label>
                <input
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="e.g. Mensah Digital Services"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Business Email
                </label>
                <input
                  type="email"
                  name="businessEmail"
                  value={formData.businessEmail}
                  onChange={handleChange}
                  placeholder="hello@business.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  name="businessPhone"
                  value={formData.businessPhone}
                  onChange={handleChange}
                  placeholder="024 000 0000"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Business Address
                </label>
                <input
                  name="businessAddress"
                  value={formData.businessAddress}
                  onChange={handleChange}
                  placeholder="Accra, Ghana"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Customer Information */}
          <section className={sectionClass}>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <UserRound size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Customer Information
                </h2>
                <p className="text-sm text-slate-500">
                  Who are you sending this invoice to?
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Customer Name *
                </label>
                <input
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  placeholder="e.g. Ama Owusu"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Customer Email
                </label>
                <input
                  type="email"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  placeholder="customer@email.com"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-sm font-semibold text-slate-700">
                  Customer Address
                </label>
                <textarea
                  name="customerAddress"
                  value={formData.customerAddress}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Enter customer billing address"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Invoice Details */}
          <section className={sectionClass}>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <CalendarDays size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Invoice Details
                </h2>
                <p className="text-sm text-slate-500">
                  Set your invoice number and dates.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Invoice Number
                </label>
                <input
                  name="invoiceNumber"
                  value={formData.invoiceNumber}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Issue Date
                </label>
                <input
                  type="date"
                  name="issueDate"
                  value={formData.issueDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Due Date
                </label>
                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Invoice Items */}
          <section className={sectionClass}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">
                  Invoice Items
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add the products or services being billed.
                </p>
              </div>

              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                <Plus size={17} />
                Add Item
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-700">
                      Item {index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={items.length === 1}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                      title="Remove item"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-3">
                      <label className="text-sm font-semibold text-slate-700">
                        Description
                      </label>
                      <input
                        value={item.description}
                        onChange={(event) =>
                          handleItemChange(
                            item.id,
                            'description',
                            event.target.value
                          )
                        }
                        placeholder="e.g. Website Design"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={item.quantity}
                        onChange={(event) =>
                          handleItemChange(
                            item.id,
                            'quantity',
                            event.target.value
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Unit Price (GH₵)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(event) =>
                          handleItemChange(
                            item.id,
                            'unitPrice',
                            event.target.value
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Amount
                      </label>
                      <div className="mt-2 flex min-h-12 items-center rounded-xl bg-slate-50 px-4 text-sm font-bold text-slate-800">
                        {formatCurrency(
                          Number(item.quantity || 0) *
                          Number(item.unitPrice || 0)
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Tax and Discount */}
          <section className={sectionClass}>
            <h2 className="mb-5 font-bold text-slate-900">
              Tax & Discount
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={taxRate}
                  onChange={(event) =>
                    setTaxRate(event.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Discount (GH₵)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountAmount}
                  onChange={(event) =>
                    setDiscountAmount(event.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Invoice Summary */}
          <section className="rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
            <h2 className="mb-6 text-lg font-bold">
              Invoice Summary
            </h2>

            <div className="ml-auto max-w-sm space-y-4">
              <div className="flex justify-between text-sm text-slate-300">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-300">
                <span>Tax ({safeTaxRate}%)</span>
                <span>{formatCurrency(taxAmount)}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-300">
                <span>Discount</span>
                <span>-{formatCurrency(safeDiscount)}</span>
              </div>

              <div className="border-t border-slate-700 pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="text-2xl font-bold text-indigo-300">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSaveInformation}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Save Information
            </button>

            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Download size={18} />
              {isGenerating
                ? 'Generating PDF...'
                : 'Download Invoice PDF'}
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}