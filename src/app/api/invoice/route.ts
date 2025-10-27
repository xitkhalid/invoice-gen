import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';

interface InvoiceData {
  trxId: string;
  invoiceId: string;
  name: string;
  mobile: string;
  paymentMethod: string;
  amount: string;
  status: string;
}

function generateInvoiceHTML(data: InvoiceData): string {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500';
      case 'pending': return 'bg-amber-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'SUCCESS';
      case 'pending': return 'PENDING';
      case 'failed': return 'FAILED';
      default: return status.toUpperCase();
    }
  };

  const getPaymentMethodName = (method: string) => {
    switch (method) {
      case 'bkash': return 'bKash';
      case 'nagad': return 'Nagad';
      case 'upay': return 'UPay';
      default: return method;
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const subtotal = parseFloat(data.amount) || 0;
  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Invoice ${data.invoiceId}</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <script>
        tailwind.config = {
          theme: {
            extend: {
              colors: {
                'github-dark': '#0d1117',
                'github-card': '#0f1720',
                'github-border': '#30363d',
                'github-accent': '#58a6ff',
                'github-text': '#c9d1d9',
                'github-muted': '#8b949e'
              }
            }
          }
        }
      </script>
      <style>
        body { 
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background-color: #0d1117;
          color: #c9d1d9;
        }
        .print-only { display: none; }
        @media print {
          .print-only { display: block; }
        }
      </style>
    </head>
    <body>
      <div class="min-h-screen bg-[#0d1117] p-8">
        <div class="max-w-4xl mx-auto bg-[#0f1720] rounded-lg shadow-2xl overflow-hidden">
          <!-- Header -->
          <div class="p-8 border-b border-[#30363d]">
            <div class="flex justify-between items-start">
              <!-- Company Info -->
              <div class="flex items-start space-x-4">
                <img 
                  src="http://localhost:3000/logo.png" 
                  alt="Company Logo" 
                  class="w-16 h-16"
                  onerror="this.style.display='none'"
                />
                <div>
                  <h1 class="text-2xl font-bold text-[#c9d1d9]">Invoice Generator Pro</h1>
                  <p class="text-[#8b949e] mt-1">123 Business Avenue, Suite 100</p>
                  <p class="text-[#8b949e]">Dhaka, Bangladesh 1000</p>
                  <p class="text-[#8b949e]">contact@invoicegenerator.com</p>
                  <p class="text-[#8b949e]">+880 1234-567890</p>
                </div>
              </div>

              <!-- Invoice Info -->
              <div class="text-right">
                <div class="inline-block px-4 py-2 bg-[#58a6ff] text-white rounded-lg mb-4">
                  <h2 class="text-2xl font-bold">INVOICE</h2>
                </div>
                <div class="space-y-2">
                  <div class="flex justify-between gap-8">
                    <span class="text-[#8b949e]">Invoice ID:</span>
                    <span class="text-[#c9d1d9] font-semibold">${data.invoiceId}</span>
                  </div>
                  <div class="flex justify-between gap-8">
                    <span class="text-[#8b949e]">Date:</span>
                    <span class="text-[#c9d1d9]">${currentDate}</span>
                  </div>
                  <div class="flex justify-between gap-8">
                    <span class="text-[#8b949e]">Due Date:</span>
                    <span class="text-[#c9d1d9]">${dueDate}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Bill To Section -->
          <div class="p-8 border-b border-[#30363d]">
            <h3 class="text-lg font-semibold text-[#c9d1d9] mb-4">Bill To:</h3>
            <div class="grid grid-cols-2 gap-8">
              <div>
                <p class="text-[#c9d1d9] font-semibold text-lg">${data.name}</p>
                <p class="text-[#8b949e] mt-1">Mobile: ${data.mobile}</p>
                <p class="text-[#8b949e]">Email: customer@example.com</p>
              </div>
              <div>
                <div class="flex items-center space-x-2">
                  <span class="text-[#8b949e]">Status:</span>
                  <span class="px-3 py-1 rounded-full text-white text-sm font-semibold ${getStatusColor(data.status)}">
                    ${getStatusText(data.status)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Transaction Info -->
          <div class="p-8 border-b border-[#30363d]">
            <h3 class="text-lg font-semibold text-[#c9d1d9] mb-4">Transaction Information</h3>
            <div class="grid grid-cols-2 gap-6">
              <div class="flex items-center space-x-3">
                <span class="text-[#8b949e]">Transaction ID:</span>
                <span class="text-[#c9d1d9] font-mono font-semibold">${data.trxId}</span>
              </div>
              <div class="flex items-center space-x-3">
                <span class="text-[#8b949e]">Payment Method:</span>
                <div class="flex items-center space-x-2">
                  <img 
                    src="http://localhost:3000/${data.paymentMethod}.png"
                    alt="${getPaymentMethodName(data.paymentMethod)}"
                    class="w-6 h-6"
                    onerror="this.style.display='none'"
                  />
                  <span class="text-[#c9d1d9] font-semibold">${getPaymentMethodName(data.paymentMethod)}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Items Table -->
          <div class="p-8 border-b border-[#30363d]">
            <h3 class="text-lg font-semibold text-[#c9d1d9] mb-4">Invoice Items</h3>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-[#30363d]">
                    <th class="text-left py-3 px-4 text-[#8b949e] font-semibold">#</th>
                    <th class="text-left py-3 px-4 text-[#8b949e] font-semibold">Description</th>
                    <th class="text-center py-3 px-4 text-[#8b949e] font-semibold">Qty</th>
                    <th class="text-right py-3 px-4 text-[#8b949e] font-semibold">Rate</th>
                    <th class="text-right py-3 px-4 text-[#8b949e] font-semibold">Tax</th>
                    <th class="text-right py-3 px-4 text-[#8b949e] font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="border-b border-[#30363d]">
                    <td class="py-4 px-4 text-[#c9d1d9]">1</td>
                    <td class="py-4 px-4 text-[#c9d1d9]">Professional Service</td>
                    <td class="py-4 px-4 text-center text-[#c9d1d9]">1</td>
                    <td class="py-4 px-4 text-right text-[#c9d1d9]">$${subtotal.toFixed(2)}</td>
                    <td class="py-4 px-4 text-right text-[#c9d1d9]">15%</td>
                    <td class="py-4 px-4 text-right text-[#c9d1d9]">$${subtotal.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Summary -->
          <div class="p-8">
            <div class="flex justify-end">
              <div class="w-80">
                <div class="space-y-2">
                  <div class="flex justify-between">
                    <span class="text-[#8b949e]">Subtotal:</span>
                    <span class="text-[#c9d1d9]">$${subtotal.toFixed(2)}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-[#8b949e]">Tax (15%):</span>
                    <span class="text-[#c9d1d9]">$${tax.toFixed(2)}</span>
                  </div>
                  <div class="flex justify-between pt-2 border-t border-[#30363d]">
                    <span class="text-lg font-bold text-[#c9d1d9]">TOTAL:</span>
                    <span class="text-lg font-bold text-[#58a6ff]">$${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="p-8 bg-[#0d1117] border-t border-[#30363d]">
            <div class="grid grid-cols-2 gap-8">
              <div>
                <h4 class="font-semibold text-[#c9d1d9] mb-2">Notes</h4>
                <p class="text-[#8b949e] text-sm">Thank you for your payment. Please keep this invoice for your records.</p>
              </div>
              <div>
                <h4 class="font-semibold text-[#c9d1d9] mb-2">Terms & Conditions</h4>
                <p class="text-[#8b949e] text-sm">Please make payment by the due date. Late payments may incur additional charges.</p>
              </div>
            </div>
            <div class="mt-6 pt-6 border-t border-[#30363d] text-center">
              <p class="text-[#8b949e] text-sm">© 2024 Invoice Generator Pro. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Get parameters
    const trxId = searchParams.get('trxId') || 'TRX000000';
    const invoiceId = searchParams.get('invoiceId') || 'INV-000000';
    const name = searchParams.get('name') || 'Unknown Customer';
    const mobile = searchParams.get('mobile') || 'N/A';
    const paymentMethod = searchParams.get('paymentMethod') || 'bkash';
    const amount = searchParams.get('amount') || '0.00';
    const status = searchParams.get('status') || 'pending';
    const type = searchParams.get('type') || 'pdf';

    // Validate required parameters
    if (!trxId || !invoiceId || !name || !amount) {
      return NextResponse.json(
        { error: 'Missing required parameters: trxId, invoiceId, name, amount' },
        { status: 400 }
      );
    }

    // Validate type
    if (!['pdf', 'png'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type. Must be pdf or png' },
        { status: 400 }
      );
    }

    // Validate status
    if (!['approved', 'pending', 'failed'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be approved, pending, or failed' },
        { status: 400 }
      );
    }

    // Validate payment method
    if (!['bkash', 'nagad', 'upay'].includes(paymentMethod)) {
      return NextResponse.json(
        { error: 'Invalid payment method. Must be bkash, nagad, or upay' },
        { status: 400 }
      );
    }

    // Generate HTML content
    const htmlContent = generateInvoiceHTML({
      trxId,
      invoiceId,
      name,
      mobile,
      paymentMethod,
      amount,
      status
    });

    // Launch Puppeteer
    const browser = await puppeteer.launch({
      headless: 'new',
      executablePath: '/usr/bin/google-chrome-stable',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        '--disable-features=TranslateUI',
        '--disable-ipc-flooding-protection'
      ]
    }).catch(async (error) => {
      console.log('Chrome launch failed, trying puppeteer default:', error.message);
      // Fallback to default puppeteer configuration
      return await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu'
        ]
      });
    });

    const page = await browser.newPage();

    // Set content and wait for it to load
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    // Generate PDF or PNG
    let buffer: Buffer;
    let contentType: string;
    
    if (type === 'pdf') {
      buffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '0px',
          right: '0px',
          bottom: '0px',
          left: '0px'
        },
        preferCSSPageSize: true
      });
      contentType = 'application/pdf';
    } else {
      // PNG with high resolution (300 DPI)
      const viewport = {
        width: 794, // A4 width in pixels at 96 DPI
        height: 1123, // A4 height in pixels at 96 DPI
        deviceScaleFactor: 3.125 // 300/96 for high resolution
      };
      
      await page.setViewport(viewport);
      
      buffer = await page.screenshot({
        type: 'png',
        fullPage: true,
        omitBackground: false
      });
      contentType = 'image/png';
    }

    await browser.close();

    // Set appropriate headers
    const headers = new Headers();
    headers.set('Content-Type', contentType);
    headers.set('Content-Disposition', `attachment; filename="${trxId}.${type}"`);
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');

    return new NextResponse(buffer, {
      status: 200,
      headers
    });

  } catch (error) {
    console.error('Invoice generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error during invoice generation' },
      { status: 500 }
    );
  }
}