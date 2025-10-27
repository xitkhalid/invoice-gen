'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Eye, FileText, Image as ImageIcon } from 'lucide-react';

export default function Home() {
  const [formData, setFormData] = useState({
    trxId: 'TRX123456789',
    invoiceId: 'INV-2024-001',
    name: 'John Doe',
    mobile: '+8801234567890',
    paymentMethod: 'bkash',
    amount: '1500.00',
    status: 'approved',
    type: 'pdf'
  });

  const [previewUrl, setPreviewUrl] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateInvoiceUrl = () => {
    const params = new URLSearchParams(formData as any).toString();
    return `/api/invoice-html?${params}`;
  };

  const handlePreview = () => {
    const url = generateInvoiceUrl();
    setPreviewUrl(url);
    window.open(url, '_blank');
  };

  const handleDownload = () => {
    const url = generateInvoiceUrl();
    const link = document.createElement('a');
    link.href = url;
    link.download = `${formData.trxId}.${formData.type}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <img 
              src="/logo.png" 
              alt="Company Logo" 
              className="h-12 w-12 mr-3"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4IiByeD0iMTIiIGZpbGw9IiM1OGE2ZmYiLz4KPHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSIxMiIgeT0iMTIiPgo8cGF0aCBkPSJNOSAySDd2MmgyVjJ6bTQgMGgtMnYyaDJWMnptNCAwaC0ydjJoMlYyek05IDdIN3YyaDJWN3ptNCAwaC0ydjJoMlY3em00IDBoLTJ2MmgyVjd6TTkgMTJIN3YyaDJ2LTJ6bTQgMGgtMnYyaDJ2LTJ6bTQgMGgtMnYyaDJ2LTJ6TTkgMTdIN3YyaDJ2LTJ6bTQgMGgtMnYyaDJ2LTJ6bTQgMGgtMnYyaDJ2LTJ6IiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4KPC9zdmc+';
              }}
            />
            <h1 className="text-4xl font-bold text-[#58a6ff]">Invoice Generator</h1>
          </div>
          <p className="text-[#8b949e] text-lg">Professional SaaS Invoice Generator with GitHub Dark Theme</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <Card className="bg-[#0f1720] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-[#c9d1d9]">Invoice Details</CardTitle>
              <CardDescription className="text-[#8b949e]">
                Fill in the invoice information to generate a professional document
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="trxId" className="text-[#c9d1d9]">Transaction ID</Label>
                  <Input
                    id="trxId"
                    value={formData.trxId}
                    onChange={(e) => handleInputChange('trxId', e.target.value)}
                    className="bg-[#0d1117] border-[#30363d] text-[#c9d1d9] focus:border-[#58a6ff]"
                  />
                </div>
                <div>
                  <Label htmlFor="invoiceId" className="text-[#c9d1d9]">Invoice ID</Label>
                  <Input
                    id="invoiceId"
                    value={formData.invoiceId}
                    onChange={(e) => handleInputChange('invoiceId', e.target.value)}
                    className="bg-[#0d1117] border-[#30363d] text-[#c9d1d9] focus:border-[#58a6ff]"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="name" className="text-[#c9d1d9]">Customer Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="bg-[#0d1117] border-[#30363d] text-[#c9d1d9] focus:border-[#58a6ff]"
                />
              </div>

              <div>
                <Label htmlFor="mobile" className="text-[#c9d1d9]">Mobile Number</Label>
                <Input
                  id="mobile"
                  value={formData.mobile}
                  onChange={(e) => handleInputChange('mobile', e.target.value)}
                  className="bg-[#0d1117] border-[#30363d] text-[#c9d1d9] focus:border-[#58a6ff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentMethod" className="text-[#c9d1d9]">Payment Method</Label>
                  <Select value={formData.paymentMethod} onValueChange={(value) => handleInputChange('paymentMethod', value)}>
                    <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-[#c9d1d9] focus:border-[#58a6ff]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0f1720] border-[#30363d]">
                      <SelectItem value="bkash">bKash</SelectItem>
                      <SelectItem value="nagad">Nagad</SelectItem>
                      <SelectItem value="upay">UPay</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="status" className="text-[#c9d1d9]">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                    <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-[#c9d1d9] focus:border-[#58a6ff]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0f1720] border-[#30363d]">
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="amount" className="text-[#c9d1d9]">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => handleInputChange('amount', e.target.value)}
                  className="bg-[#0d1117] border-[#30363d] text-[#c9d1d9] focus:border-[#58a6ff]"
                />
              </div>

              <div>
                <Label htmlFor="type" className="text-[#c9d1d9]">Export Format</Label>
                <Tabs value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                  <TabsList className="bg-[#0d1117] border-[#30363d]">
                    <TabsTrigger value="pdf" className="data-[state=active]:bg-[#58a6ff] data-[state=active]:text-white">
                      <FileText className="w-4 h-4 mr-2" />
                      PDF
                    </TabsTrigger>
                    <TabsTrigger value="png" className="data-[state=active]:bg-[#58a6ff] data-[state=active]:text-white">
                      <ImageIcon className="w-4 h-4 mr-2" />
                      PNG
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="flex gap-4 pt-4">
                <Button onClick={handlePreview} className="flex-1 bg-[#58a6ff] hover:bg-[#4290e0] text-white">
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </Button>
                <Button onClick={handleDownload} className="flex-1 bg-[#238636] hover:bg-[#2ea043] text-white">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview Section */}
          <Card className="bg-[#0f1720] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-[#c9d1d9]">API Usage</CardTitle>
              <CardDescription className="text-[#8b949e]">
                Direct API endpoint for programmatic access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-[#c9d1d9]">HTML Preview Endpoint</Label>
                <div className="mt-2 p-3 bg-[#0d1117] border border-[#30363d] rounded-lg font-mono text-sm text-[#58a6ff] break-all">
                  /api/invoice-html?{new URLSearchParams(formData as any).toString()}
                </div>
              </div>
              
              <div>
                <Label className="text-[#c9d1d9]">PDF/PNG Download Endpoint</Label>
                <div className="mt-2 p-3 bg-[#0d1117] border border-[#30363d] rounded-lg font-mono text-sm text-[#58a6ff] break-all">
                  /api/invoice?{new URLSearchParams(formData as any).toString()}
                </div>
                <p className="text-xs text-[#8b949e] mt-2">Note: PDF/PNG generation requires additional system dependencies</p>
              </div>

              <div>
                <Label className="text-[#c9d1d9]">Parameters</Label>
                <div className="mt-2 space-y-2 text-sm">
                  <div className="flex justify-between p-2 bg-[#0d1117] rounded">
                    <span className="text-[#8b949e]">trxId</span>
                    <span className="text-[#c9d1d9]">{formData.trxId}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0d1117] rounded">
                    <span className="text-[#8b949e]">invoiceId</span>
                    <span className="text-[#c9d1d9]">{formData.invoiceId}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0d1117] rounded">
                    <span className="text-[#8b949e]">name</span>
                    <span className="text-[#c9d1d9]">{formData.name}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0d1117] rounded">
                    <span className="text-[#8b949e]">mobile</span>
                    <span className="text-[#c9d1d9]">{formData.mobile}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0d1117] rounded">
                    <span className="text-[#8b949e]">paymentMethod</span>
                    <span className="text-[#c9d1d9]">{formData.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0d1117] rounded">
                    <span className="text-[#8b949e]">amount</span>
                    <span className="text-[#c9d1d9]">${formData.amount}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0d1117] rounded">
                    <span className="text-[#8b949e]">status</span>
                    <Badge className={`${getStatusColor(formData.status)} text-white`}>
                      {getStatusText(formData.status)}
                    </Badge>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0d1117] rounded">
                    <span className="text-[#8b949e]">type</span>
                    <span className="text-[#c9d1d9]">{formData.type.toUpperCase()}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#0d1117] border border-[#30363d] rounded-lg">
                <h4 className="font-semibold text-[#58a6ff] mb-2">Features</h4>
                <ul className="space-y-1 text-sm text-[#8b949e]">
                  <li>• GitHub Dark Theme design</li>
                  <li>• Dynamic payment method logos</li>
                  <li>• High-resolution output (300 DPI)</li>
                  <li>• Professional invoice layout</li>
                  <li>• Status badges with colors</li>
                  <li>• Automatic file download</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}