
const INVOICES_KEY = 'invory_invoices'
const SETTINGS_KEY = 'invory_settings'
const STORAGE_VERSION = 1

const readStorage = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.error(`Could not read ${key}:`, error)
    return fallback
  }
}

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`Could not save ${key}:`, error)

    if (error.name === 'QuotaExceededError') {
      throw new Error(
        'Storage is full. Remove some old data or use smaller logo images.'
      )
    }

    throw new Error('Unable to save your data in this browser.')
  }
}

// INVOICES

export const getInvoices = () => {
  return readStorage(INVOICES_KEY, [])
}

export const getInvoiceById = (id) => {
  return getInvoices().find((invoice) => invoice.id === id) || null
}

export const saveInvoice = (invoiceData) => {
  const invoices = getInvoices()
  const now = new Date().toISOString()

  const invoice = {
    ...invoiceData,
    id: invoiceData.id || crypto.randomUUID(),
    status: invoiceData.status || 'unpaid',
    createdAt: invoiceData.createdAt || now,
    updatedAt: now,
    storageVersion: STORAGE_VERSION,
  }

  const existingIndex = invoices.findIndex(
    (item) => item.id === invoice.id
  )

  if (existingIndex >= 0) {
    invoices[existingIndex] = invoice
  } else {
    invoices.unshift(invoice)
  }

  writeStorage(INVOICES_KEY, invoices)

  return invoice
}

export const updateInvoice = (id, updates) => {
  const invoices = getInvoices()
  const index = invoices.findIndex((invoice) => invoice.id === id)

  if (index === -1) {
    throw new Error('Invoice not found.')
  }

  invoices[index] = {
    ...invoices[index],
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  }

  writeStorage(INVOICES_KEY, invoices)

  return invoices[index]
}

export const deleteInvoice = (id) => {
  const invoices = getInvoices()
  const updatedInvoices = invoices.filter(
    (invoice) => invoice.id !== id
  )

  writeStorage(INVOICES_KEY, updatedInvoices)

  return updatedInvoices
}

// BUSINESS SETTINGS

export const getSettings = () => {
  return readStorage(SETTINGS_KEY, {
    businessName: '',
    businessEmail: '',
    businessPhone: '',
    businessAddress: '',
    logo: '',
    currency: 'GHS',
    defaultTaxRate: 0,
    invoicePrefix: 'INV',
    paymentInstructions: '',
  })
}

export const saveSettings = (settings) => {
  const currentSettings = getSettings()

  const updatedSettings = {
    ...currentSettings,
    ...settings,
    updatedAt: new Date().toISOString(),
    storageVersion: STORAGE_VERSION,
  }

  writeStorage(SETTINGS_KEY, updatedSettings)

  return updatedSettings
}

// DASHBOARD STATISTICS

export const getDashboardStats = () => {
  const invoices = getInvoices()

  const totalInvoices = invoices.length

  const totalValue = invoices.reduce(
    (sum, invoice) => sum + Number(invoice.total || 0),
    0
  )

  const paidInvoices = invoices.filter(
    (invoice) => invoice.status === 'paid'
  )

  const unpaidInvoices = invoices.filter(
    (invoice) => invoice.status === 'unpaid'
  )

  const overdueInvoices = invoices.filter((invoice) => {
    return (
      invoice.status !== 'paid' &&
      invoice.dueDate &&
      new Date(invoice.dueDate) < new Date()
    )
  })

  return {
    totalInvoices,
    totalValue,
    paidCount: paidInvoices.length,
    unpaidCount: unpaidInvoices.length,
    overdueCount: overdueInvoices.length,
    paidValue: paidInvoices.reduce(
      (sum, invoice) => sum + Number(invoice.total || 0),
      0
    ),
    unpaidValue: unpaidInvoices.reduce(
      (sum, invoice) => sum + Number(invoice.total || 0),
      0
    ),
  }
}

// BACKUP AND RESTORE

export const exportBackup = () => {
  return {
    app: 'Invory',
    version: STORAGE_VERSION,
    exportedAt: new Date().toISOString(),
    invoices: getInvoices(),
    settings: getSettings(),
  }
}

export const importBackup = (backup) => {
  if (
    backup?.app !== 'Invory' ||
    !Array.isArray(backup.invoices) ||
    !backup.settings
  ) {
    throw new Error('Invalid Invory backup file.')
  }

  writeStorage(INVOICES_KEY, backup.invoices)
  writeStorage(SETTINGS_KEY, backup.settings)

  return true
}
