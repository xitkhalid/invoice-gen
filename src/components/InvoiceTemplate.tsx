interface InvoiceTemplateProps {
  trxId: string;
  invoiceId: string;
  name: string;
  mobile: string;
  paymentMethod: string;
  amount: string;
  status: string;
}

export default function InvoiceTemplate({
  trxId,
  invoiceId,
  name,
  mobile,
  paymentMethod,
  amount,
  status
}: InvoiceTemplateProps) {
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

  const subtotal = parseFloat(amount) || 0;
  const tax = subtotal * 0.15; // 15% tax
  const total = subtotal + tax;

  return (
    <div className="min-h-screen bg-[#0d1117] p-8">
      <div className="max-w-4xl mx-auto bg-[#0f1720] rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-8 border-b border-[#30363d]">
          <div className="flex justify-between items-start">
            {/* Company Info */}
            <div className="flex items-start space-x-4">
              <img 
                src="/logo.png" 
                alt="Company Logo" 
                className="w-16 h-16"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTYiIGZpbGw9IiM1OGE2ZmYiLz4KPHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSIxNiIgeT0iMTYiPgo8cGF0aCBkPSJNMTAgNEg4djJoMlY0em02IDBoLTJ2MmgyVjR6bTYgMGgtMnYyaDJWNHptMTAgNGgtMnYyaDJWOHptNiAwaC0ydjJoMlY4em02IDBoLTJ2MmgyVjh6bTAgNmgtMnYyaDJ2LTJ6bTYgMGgtMnYyaDJ2LTJ6bTYgMGgtMnYyaDJ2LTJ6bTAgNmgtMnYyaDJ2LTJ6bTYgMGgtMnYyaDJ2LTJ6bTYgMGgtMnYyaDJ2LTJ6bTAgNmgtMnYyaDJ2LTJ6bTYgMGgtMnYyaDJ2LTJ6bTYgMGgtMnYyaDJ2LTJ6IiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4KPC9zdmc+';
                }}
              />
              <div>
                <h1 className="text-2xl font-bold text-[#c9d1d9]">Invoice Generator Pro</h1>
                <p className="text-[#8b949e] mt-1">123 Business Avenue, Suite 100</p>
                <p className="text-[#8b949e]">Dhaka, Bangladesh 1000</p>
                <p className="text-[#8b949e]">contact@invoicegenerator.com</p>
                <p className="text-[#8b949e]">+880 1234-567890</p>
              </div>
            </div>

            {/* Invoice Info */}
            <div className="text-right">
              <div className="inline-block px-4 py-2 bg-[#58a6ff] text-white rounded-lg mb-4">
                <h2 className="text-2xl font-bold">INVOICE</h2>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between gap-8">
                  <span className="text-[#8b949e]">Invoice ID:</span>
                  <span className="text-[#c9d1d9] font-semibold">{invoiceId}</span>
                </div>
                <div className="flex justify-between gap-8">
                  <span className="text-[#8b949e]">Date:</span>
                  <span className="text-[#c9d1d9]">{currentDate}</span>
                </div>
                <div className="flex justify-between gap-8">
                  <span className="text-[#8b949e]">Due Date:</span>
                  <span className="text-[#c9d1d9]">{dueDate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To Section */}
        <div className="p-8 border-b border-[#30363d]">
          <h3 className="text-lg font-semibold text-[#c9d1d9] mb-4">Bill To:</h3>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-[#c9d1d9] font-semibold text-lg">{name}</p>
              <p className="text-[#8b949e] mt-1">Mobile: {mobile}</p>
              <p className="text-[#8b949e]">Email: customer@example.com</p>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[#8b949e]">Status:</span>
                <span className={`px-3 py-1 rounded-full text-white text-sm font-semibold ${getStatusColor(status)}`}>
                  {getStatusText(status)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Transaction Info */}
        <div className="p-8 border-b border-[#30363d]">
          <h3 className="text-lg font-semibold text-[#c9d1d9] mb-4">Transaction Information</h3>
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center space-x-3">
              <span className="text-[#8b949e]">Transaction ID:</span>
              <span className="text-[#c9d1d9] font-mono font-semibold">{trxId}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-[#8b949e]">Payment Method:</span>
              <div className="flex items-center space-x-2">
                <img 
                  src={`/${paymentMethod}.png`}
                  alt={getPaymentMethodName(paymentMethod)}
                  className="w-6 h-6"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                <span className="text-[#c9d1d9] font-semibold">{getPaymentMethodName(paymentMethod)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="p-8 border-b border-[#30363d]">
          <h3 className="text-lg font-semibold text-[#c9d1d9] mb-4">Invoice Items</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#30363d]">
                  <th className="text-left py-3 px-4 text-[#8b949e] font-semibold">#</th>
                  <th className="text-left py-3 px-4 text-[#8b949e] font-semibold">Description</th>
                  <th className="text-center py-3 px-4 text-[#8b949e] font-semibold">Qty</th>
                  <th className="text-right py-3 px-4 text-[#8b949e] font-semibold">Rate</th>
                  <th className="text-right py-3 px-4 text-[#8b949e] font-semibold">Tax</th>
                  <th className="text-right py-3 px-4 text-[#8b949e] font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[#30363d]">
                  <td className="py-4 px-4 text-[#c9d1d9]">1</td>
                  <td className="py-4 px-4 text-[#c9d1d9]">Professional Service</td>
                  <td className="py-4 px-4 text-center text-[#c9d1d9]">1</td>
                  <td className="py-4 px-4 text-right text-[#c9d1d9]">${subtotal.toFixed(2)}</td>
                  <td className="py-4 px-4 text-right text-[#c9d1d9]">15%</td>
                  <td className="py-4 px-4 text-right text-[#c9d1d9]">${subtotal.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary */}
        <div className="p-8">
          <div className="flex justify-end">
            <div className="w-80">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#8b949e]">Subtotal:</span>
                  <span className="text-[#c9d1d9]">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8b949e]">Tax (15%):</span>
                  <span className="text-[#c9d1d9]">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#30363d]">
                  <span className="text-lg font-bold text-[#c9d1d9]">TOTAL:</span>
                  <span className="text-lg font-bold text-[#58a6ff]">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 bg-[#0d1117] border-t border-[#30363d]">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold text-[#c9d1d9] mb-2">Notes</h4>
              <p className="text-[#8b949e] text-sm">Thank you for your payment. Please keep this invoice for your records.</p>
            </div>
            <div>
              <h4 className="font-semibold text-[#c9d1d9] mb-2">Terms & Conditions</h4>
              <p className="text-[#8b949e] text-sm">Please make payment by the due date. Late payments may incur additional charges.</p>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-[#30363d] text-center">
            <p className="text-[#8b949e] text-sm">© 2024 Invoice Generator Pro. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}