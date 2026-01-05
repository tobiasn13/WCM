// Document generation utilities

import { formatCurrency } from './helpers'

// Convert date to formal English format
export function formatFormalDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  return `on ${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

// Convert number to English words
export function numberToWords(num: number): string {
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
  const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']

  if (num === 0) return 'zero'
  if (num < 0) return 'minus ' + numberToWords(-num)

  if (num < 10) return ones[num]
  if (num < 20) return teens[num - 10]
  if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + ones[num % 10] : '')
  if (num < 1000) return ones[Math.floor(num / 100)] + ' hundred' + (num % 100 !== 0 ? ' ' + numberToWords(num % 100) : '')
  if (num < 1000000) return numberToWords(Math.floor(num / 1000)) + ' thousand' + (num % 1000 !== 0 ? ' ' + numberToWords(num % 1000) : '')
  if (num < 1000000000) return numberToWords(Math.floor(num / 1000000)) + ' million' + (num % 1000000 !== 0 ? ' ' + numberToWords(num % 1000000) : '')
  if (num < 1000000000000) return numberToWords(Math.floor(num / 1000000000)) + ' billion' + (num % 1000000000 !== 0 ? ' ' + numberToWords(num % 1000000000) : '')

  return num.toString()
}

// Capitalize first letter of each word
export function capitalizeWords(str: string): string {
  return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

// Generate Invoice HTML
export function generateInvoiceHTML(data: {
  invoiceNumber: string
  invoiceDate: string
  vendorName: string
  vendorAddress: string
  vendorLogo?: string
  bankName: string
  bankAccount: string
  accountHolder: string
  clientName: string
  clientPhone?: string
  eventDate: string
  eventLocation?: string
  items: { name: string; price: number; qty: number }[]
  payments: { amount: number; date?: string; note?: string }[]
  packagePrice: number
}): string {
  const totalPaid = data.payments.reduce((acc, p) => acc + p.amount, 0)
  const remaining = data.packagePrice - totalPaid

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice - ${data.clientName}</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 12px; line-height: 1.5; margin: 0; padding: 20px; }
    .header { display: flex; justify-content: space-between; margin-bottom: 30px; border-bottom: 2px solid #f59e0b; padding-bottom: 20px; }
    .logo { font-size: 24px; font-weight: bold; color: #f59e0b; }
    .invoice-title { text-align: right; }
    .invoice-title h1 { margin: 0; color: #333; }
    .invoice-number { color: #666; }
    .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
    .info-box { width: 48%; }
    .info-box h3 { margin: 0 0 10px; color: #f59e0b; font-size: 12px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th { background: #f59e0b; color: white; padding: 10px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #eee; }
    .total-row { font-weight: bold; background: #fef3c7; }
    .amount { text-align: right; }
    .bank-info { background: #f8f8f8; padding: 15px; border-radius: 8px; margin-top: 20px; }
    .footer { text-align: center; margin-top: 30px; color: #666; font-size: 10px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">${data.vendorName}</div>
    <div class="invoice-title">
      <h1>INVOICE</h1>
      <p class="invoice-number">${data.invoiceNumber}</p>
      <p>${data.invoiceDate}</p>
    </div>
  </div>

  <div class="info-section">
    <div class="info-box">
      <h3>To</h3>
      <p><strong>${data.clientName}</strong></p>
      <p>${data.clientPhone || '-'}</p>
    </div>
    <div class="info-box">
      <h3>Event Details</h3>
      <p>Date: ${data.eventDate}</p>
      <p>Location: ${data.eventLocation || '-'}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th style="width: 60px; text-align: center;">Qty</th>
        <th style="width: 120px;" class="amount">Price</th>
        <th style="width: 120px;" class="amount">Subtotal</th>
      </tr>
    </thead>
    <tbody>
      ${data.items.map(item => `
        <tr>
          <td>${item.name.replace(/\n/g, '<br>')}</td>
          <td style="text-align: center;">${item.qty}</td>
          <td class="amount">${formatCurrency(item.price)}</td>
          <td class="amount">${formatCurrency(item.price * item.qty)}</td>
        </tr>
      `).join('')}
      <tr class="total-row">
        <td colspan="3">TOTAL</td>
        <td class="amount">${formatCurrency(data.packagePrice)}</td>
      </tr>
    </tbody>
  </table>

  <h3 style="color: #f59e0b;">Payment History</h3>
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Note</th>
        <th class="amount">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${data.payments.map(p => `
        <tr>
          <td>${p.date || '-'}</td>
          <td>${p.note || 'Payment'}</td>
          <td class="amount">${formatCurrency(p.amount)}</td>
        </tr>
      `).join('')}
      <tr style="font-weight: bold;">
        <td colspan="2">Total Paid</td>
        <td class="amount" style="color: green;">${formatCurrency(totalPaid)}</td>
      </tr>
      <tr style="font-weight: bold; background: #fee2e2;">
        <td colspan="2">REMAINING BALANCE</td>
        <td class="amount" style="color: red;">${formatCurrency(remaining)}</td>
      </tr>
    </tbody>
  </table>

  <div class="bank-info">
    <h3 style="margin: 0 0 10px; color: #333;">Payment can be transferred to:</h3>
    <p><strong>${data.bankName}</strong></p>
    <p>Account No: <strong>${data.bankAccount}</strong></p>
    <p>A/N: <strong>${data.accountHolder}</strong></p>
  </div>

  <div class="footer">
    <p>${data.vendorName} | ${data.vendorAddress}</p>
  </div>
</body>
</html>
`
}

// Generate Receipt HTML
export function generateReceiptHTML(data: {
  receiptNumber: string
  receiptDate: string
  vendorName: string
  vendorAddress: string
  ownerName: string
  clientName: string
  amount: number
  paymentNote: string
  paymentFor: string
}): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt - ${data.clientName}</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 12px; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; border: 2px solid #333; padding: 30px; }
    .header { text-align: center; margin-bottom: 30px; }
    .header h1 { margin: 0; font-size: 28px; letter-spacing: 5px; }
    .header p { margin: 5px 0; color: #666; }
    .receipt-number { text-align: right; margin-bottom: 20px; }
    .content { margin: 20px 0; }
    .row { display: flex; margin-bottom: 15px; }
    .label { width: 180px; font-weight: bold; }
    .value { flex: 1; border-bottom: 1px dotted #333; padding-left: 10px; }
    .amount-box { background: #f8f8f8; padding: 20px; text-align: center; margin: 20px 0; border: 1px solid #ddd; }
    .amount-box .amount { font-size: 24px; font-weight: bold; color: #333; }
    .amount-box .amount-words { font-style: italic; color: #666; margin-top: 5px; }
    .signature-section { display: flex; justify-content: space-between; margin-top: 50px; }
    .signature-box { width: 200px; text-align: center; }
    .signature-line { border-top: 1px solid #333; margin-top: 60px; padding-top: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>RECEIPT</h1>
      <p>${data.vendorName}</p>
      <p>${data.vendorAddress}</p>
    </div>

    <div class="receipt-number">
      <p>No: ${data.receiptNumber}</p>
      <p>Date: ${data.receiptDate}</p>
    </div>

    <div class="content">
      <div class="row">
        <span class="label">Received from</span>
        <span class="value">${data.clientName}</span>
      </div>

      <div class="amount-box">
        <div class="amount">${formatCurrency(data.amount)}</div>
        <div class="amount-words">(${capitalizeWords(numberToWords(data.amount))} Rupiah)</div>
      </div>

      <div class="row">
        <span class="label">For payment</span>
        <span class="value">${data.paymentFor}</span>
      </div>

      <div class="row">
        <span class="label">Note</span>
        <span class="value">${data.paymentNote || '-'}</span>
      </div>
    </div>

    <div class="signature-section">
      <div class="signature-box">
        <p>Payer</p>
        <div class="signature-line">${data.clientName}</div>
      </div>
      <div class="signature-box">
        <p>Recipient</p>
        <div class="signature-line">${data.ownerName}</div>
      </div>
    </div>
  </div>
</body>
</html>
`
}

// Generate MOU HTML
export function generateMOUHTML(data: {
  vendorName: string
  vendorAddress: string
  ownerName: string
  clientName: string
  eventDate: string
  eventLocation: string
  packagePrice: number
  items: { name: string; price: number; qty: number }[]
  signDate: string
}): string {
  const today = new Date(data.signDate)
  const formalDate = formatFormalDate(today)

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Agreement - ${data.clientName}</title>
  <style>
    body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.8; margin: 40px; }
    h1 { text-align: center; margin-bottom: 5px; }
    h2 { text-align: center; margin-top: 0; font-weight: normal; margin-bottom: 30px; }
    .parties { margin: 30px 0; }
    .party { margin-bottom: 20px; }
    .party-label { font-weight: bold; }
    .article { margin: 20px 0; }
    .article-title { font-weight: bold; text-align: center; margin-bottom: 10px; }
    .signature-section { display: flex; justify-content: space-between; margin-top: 60px; }
    .signature-box { width: 40%; text-align: center; }
    .signature-line { border-top: 1px solid #333; margin-top: 80px; padding-top: 5px; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    th, td { border: 1px solid #333; padding: 8px; text-align: left; }
    th { background: #f0f0f0; }
    .amount { text-align: right; }
  </style>
</head>
<body>
  <h1>SERVICE AGREEMENT</h1>
  <h2>WEDDING ORGANIZER SERVICES</h2>

  <p>On ${formalDate}, located at ${data.vendorAddress || '[Vendor Address]'}, this agreement is made between:</p>

  <div class="parties">
    <div class="party">
      <p class="party-label">FIRST PARTY (Vendor)</p>
      <p>Name: ${data.vendorName}</p>
      <p>Address: ${data.vendorAddress || '-'}</p>
      <p>Represented by: ${data.ownerName || '[Owner Name]'}</p>
    </div>

    <div class="party">
      <p class="party-label">SECOND PARTY (Client)</p>
      <p>Name: ${data.clientName}</p>
    </div>
  </div>

  <div class="article">
    <p class="article-title">ARTICLE 1 - SCOPE</p>
    <p>The FIRST PARTY agrees to provide Wedding Organizer services for the event held on:</p>
    <ul>
      <li>Date: ${data.eventDate}</li>
      <li>Location: ${data.eventLocation || '-'}</li>
    </ul>
  </div>

  <div class="article">
    <p class="article-title">ARTICLE 2 - SERVICES</p>
    <p>The agreed services include:</p>
    <table>
      <thead>
        <tr>
          <th>No</th>
          <th>Service Description</th>
          <th>Qty</th>
          <th class="amount">Price</th>
        </tr>
      </thead>
      <tbody>
        ${data.items.map((item, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${item.name.replace(/\n/g, '<br>')}</td>
            <td>${item.qty}</td>
            <td class="amount">${formatCurrency(item.price * item.qty)}</td>
          </tr>
        `).join('')}
        <tr style="font-weight: bold;">
          <td colspan="3">TOTAL</td>
          <td class="amount">${formatCurrency(data.packagePrice)}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="article">
    <p class="article-title">ARTICLE 3 - PAYMENT</p>
    <p>Total contract value of <strong>${formatCurrency(data.packagePrice)}</strong> (${capitalizeWords(numberToWords(data.packagePrice))} Rupiah) with payment terms as mutually agreed.</p>
  </div>

  <div class="article">
    <p class="article-title">ARTICLE 4 - CLOSING</p>
    <p>This agreement is made in good faith and signed by both parties without any coercion.</p>
  </div>

  <div class="signature-section">
    <div class="signature-box">
      <p>FIRST PARTY</p>
      <div class="signature-line">${data.ownerName || '[Owner Name]'}</div>
    </div>
    <div class="signature-box">
      <p>SECOND PARTY</p>
      <div class="signature-line">${data.clientName}</div>
    </div>
  </div>
</body>
</html>
`
}

// Open print preview
export function printDocument(html: string) {
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.print()
  }
}
