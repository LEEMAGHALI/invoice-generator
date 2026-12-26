import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export async function generateInvoicePDF({
  formData,
  logo,
  items,
  subtotal,
  taxRate,
  taxAmount,
  discountAmount,
  total,
}) {
  const doc = new jsPDF()

  const formatCurrency = (amount) =>
    `GHS ${Number(amount || 0).toFixed(2)}`

  // Convert uploaded logo to PNG for PDF compatibility
  if (logo) {
    try {
      const response = await fetch(logo)
      const blob = await response.blob()
      const imageUrl = URL.createObjectURL(blob)

      const image = new Image()

      await new Promise((resolve, reject) => {
        image.onload = resolve
        image.onerror = reject
        image.src = imageUrl
      })

      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight

      const context = canvas.getContext('2d')
      context.drawImage(image, 0, 0)

      const base64Logo = canvas.toDataURL('image/png')

      doc.addImage(base64Logo, 'PNG', 155, 30, 35, 35)

      URL.revokeObjectURL(imageUrl)
    } catch (error) {
      console.error('Could not add business logo:', error)
    }
  }

  // Header
  doc.setFontSize(24)
  doc.setTextColor(79, 70, 229)
  doc.text('INVOICE', 145, 20)

  // Business details
  doc.setFontSize(12)
  doc.setTextColor(40, 40, 40)
  doc.setFont(undefined, 'bold')
  doc.text(formData.businessName || 'Your Business', 14, 25)

  doc.setFont(undefined, 'normal')
  doc.setFontSize(9)

  let businessY = 32

  if (formData.businessEmail) {
    doc.text(formData.businessEmail, 14, businessY)
    businessY += 5
  }

  if (formData.businessPhone) {
    doc.text(formData.businessPhone, 14, businessY)
    businessY += 5
  }

  if (formData.businessAddress) {
    const addressLines = doc.splitTextToSize(
      formData.businessAddress,
      100
    )
    doc.text(addressLines, 14, businessY)
  }

  // Invoice information
  doc.setFontSize(10)
  doc.text(`Invoice No: ${formData.invoiceNumber || '-'}`, 14, 70)
  doc.text(`Issue Date: ${formData.issueDate || '-'}`, 14, 77)
  doc.text(`Due Date: ${formData.dueDate || '-'}`, 14, 84)

  // Customer details
  doc.setFontSize(11)
  doc.setFont(undefined, 'bold')
  doc.text('BILL TO:', 14, 103)

  doc.setFont(undefined, 'normal')
  doc.setFontSize(10)

  doc.text(formData.customerName || 'Customer', 14, 110)

  let customerY = 116

  if (formData.customerEmail) {
    doc.text(formData.customerEmail, 14, customerY)
    customerY += 6
  }

  if (formData.customerAddress) {
    const addressLines = doc.splitTextToSize(
      formData.customerAddress,
      100
    )
    doc.text(addressLines, 14, customerY)
  }

  // Invoice items
  autoTable(doc, {
    startY: 140,
    head: [['Description', 'Quantity', 'Unit Price', 'Amount']],
    body: items.map((item) => [
      item.description || 'Item',
      String(item.quantity),
      formatCurrency(item.unitPrice),
      formatCurrency(
        Number(item.quantity || 0) * Number(item.unitPrice || 0)
      ),
    ]),
    theme: 'grid',
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: 255,
    },
    styles: {
      fontSize: 9,
      cellPadding: 4,
    },
  })

  // Totals
  let finalY = doc.lastAutoTable.finalY + 12

  if (finalY > 250) {
    doc.addPage()
    finalY = 25
  }

  doc.setFontSize(10)
  doc.setTextColor(40, 40, 40)

  doc.text(`Subtotal: ${formatCurrency(subtotal)}`, 140, finalY)
  doc.text(`Tax (${taxRate}%): ${formatCurrency(taxAmount)}`, 140, finalY + 8)
  doc.text(
    `Discount: -${formatCurrency(discountAmount)}`,
    140,
    finalY + 16
  )

  doc.setFontSize(13)
  doc.setFont(undefined, 'bold')
  doc.setTextColor(79, 70, 229)
  doc.text(`TOTAL: ${formatCurrency(total)}`, 140, finalY + 28)

  // Footer
  doc.setFont(undefined, 'normal')
  doc.setFontSize(9)
  doc.setTextColor(120, 120, 120)

  doc.text(
    'Thank you for your business!',
    105,
    285,
    { align: 'center' }
  )

  // Download PDF
  const fileName = `${formData.invoiceNumber || 'invoice'}.pdf`
  doc.save(fileName)
}