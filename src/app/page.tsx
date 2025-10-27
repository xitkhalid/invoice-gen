'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Eye, FileText, ImageIcon, Loader2, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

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
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isDownloadLoading, setIsDownloadLoading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generatePreviewUrl = () => {
    const params = new URLSearchParams(formData as any).toString();
    return `/api/invoice-html?${params}`;
  };

  const generateDownloadUrl = () => {
    const params = new URLSearchParams(formData as any).toString();
    return `/api/invoice?${params}`;
  };

  const handlePreview = async () => {
    setIsPreviewLoading(true);
    setDownloadStatus('idle');
    
    try {
      const url = generatePreviewUrl();
      setPreviewUrl(url);
      
      // Validate the URL by making a quick HEAD request
      const response = await fetch(url, { method: 'HEAD' });
      
      if (!response.ok) {
        throw new Error('Failed to generate preview');
      }
      
      // Open in new window
      window.open(url, '_blank', 'noopener,noreferrer');
      
      // Add to recent invoices
      const invoice = {
        ...formData,
        timestamp: new Date().toISOString(),
        previewUrl: url
      };
      setRecentInvoices(prev => [invoice, ...prev.slice(0, 4)]); // Keep last 5
      
      toast({
        title: "Preview Generated",
        description: "Invoice preview opened in new tab",
      });
      
    } catch (error) {
      console.error('Preview failed:', error);
      toast({
        title: "Preview Failed",
        description: "Could not generate invoice preview",
        variant: "destructive",
      });
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloadLoading(true);
    setDownloadStatus('idle');
    
    try {
      const url = generateDownloadUrl();
      const response = await fetch(url);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to generate invoice');
      }

      const contentType = response.headers.get('Content-Type');
      
      // Check if we got a fallback HTML instead of PDF/PNG
      if (contentType && contentType.includes('text/html')) {
        // Fallback to HTML preview
        const previewUrl = generatePreviewUrl();
        window.open(previewUrl, '_blank', 'noopener,noreferrer');
        
        toast({
          title: "PDF/PNG Generation Unavailable",
          description: "Opened HTML preview instead. Use browser print to save as PDF.",
          variant: "default",
        });
        
        setDownloadStatus('error');
      } else {
        // Successful PDF/PNG generation
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `${formData.trxId}.${formData.type}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
        
        setDownloadStatus('success');
        
        toast({
          title: "Download Started",
          description: `${formData.type.toUpperCase()} invoice downloaded successfully`,
        });
        
        // Add to recent invoices
        const invoice = {
          ...formData,
          timestamp: new Date().toISOString(),
          downloadUrl: url
        };
        setRecentInvoices(prev => [invoice, ...prev.slice(0, 4)]);
      }
      
    } catch (error) {
      console.error('Download failed:', error);
      setDownloadStatus('error');
      
      toast({
        title: "Download Failed",
        description: error instanceof Error ? error.message : "Could not download invoice",
        variant: "destructive",
      });
      
      // Fallback to HTML preview
      setTimeout(() => {
        handlePreview();
      }, 1000);
      
    } finally {
      setIsDownloadLoading(false);
      
      // Reset status after 3 seconds
      if (downloadStatus !== 'idle') {
        setTimeout(() => setDownloadStatus('idle'), 3000);
      }
    }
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

          {/* Tabs for Single and Batch Generation */}
          <Tabs defaultValue="single" className="mb-8">
            <TabsList className="bg-[#0f1720] border border-[#30363d] w-full max-w-md mx-auto">
              <TabsTrigger value="single" className="data-[state=active]:bg-[#58a6ff] data-[state=active]:text-white">
                Single Invoice
              </TabsTrigger>
              <TabsTrigger value="batch" className="data-[state=active]:bg-[#58a6ff] data-[state=active]:text-white">
                Batch Generation
              </TabsTrigger>
            </TabsList>

            <TabsContent value="single" className="mt-6">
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
                <Button 
                  onClick={handlePreview} 
                  disabled={isPreviewLoading || isDownloadLoading}
                  className="flex-1 bg-[#58a6ff] hover:bg-[#4290e0] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPreviewLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </>
                  )}
                </Button>
                
                <Button 
                  onClick={handleDownload} 
                  disabled={isPreviewLoading || isDownloadLoading}
                  className={`flex-1 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all ${
                    downloadStatus === 'success' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : downloadStatus === 'error'
                      ? 'bg-orange-600 hover:bg-orange-700'
                      : 'bg-[#238636] hover:bg-[#2ea043]'
                  }`}
                >
                  {isDownloadLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : downloadStatus === 'success' ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Downloaded
                    </>
                  ) : downloadStatus === 'error' ? (
                    <>
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Try Preview
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </>
                  )}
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
                  {generatePreviewUrl()}
                </div>
              </div>
              
              <div>
                <Label className="text-[#c9d1d9]">PDF/PNG Download Endpoint</Label>
                <div className="mt-2 p-3 bg-[#0d1117] border border-[#30363d] rounded-lg font-mono text-sm text-[#58a6ff] break-all">
                  {generateDownloadUrl()}
                </div>
                <p className="text-xs text-[#8b949e] mt-2">Returns binary file for download with proper headers</p>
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

              {/* Recent Invoices */}
              {recentInvoices.length > 0 && (
                <div className="p-4 bg-[#0d1117] border border-[#30363d] rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-[#58a6ff]">Recent Invoices</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRecentInvoices([])}
                      className="text-[#8b949e] hover:text-[#c9d1d9]"
                    >
                      Clear
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {recentInvoices.map((invoice, index) => (
                      <div
                        key={`${invoice.trxId}-${index}`}
                        className="flex items-center justify-between p-2 bg-[#0f1720] rounded border border-[#30363d]"
                      >
                        <div className="flex items-center space-x-3">
                          <Badge className={`${getStatusColor(invoice.status)} text-white text-xs`}>
                            {getStatusText(invoice.status)}
                          </Badge>
                          <div>
                            <p className="text-sm text-[#c9d1d9] font-medium">{invoice.trxId}</p>
                            <p className="text-xs text-[#8b949e]">{invoice.name} • ${invoice.amount}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-[#8b949e]">
                            {new Date(invoice.timestamp).toLocaleTimeString()}
                          </span>
                          {invoice.previewUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(invoice.previewUrl, '_blank')}
                              className="text-[#58a6ff] hover:text-[#79c0ff]"
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
            </TabsContent>

            <TabsContent value="batch" className="mt-6">
              <BatchGeneration />
            </TabsContent>
          </Tabs>
      </div>
    </div>
  );
}

function BatchGeneration() {
  const [batchData, setBatchData] = useState(`[
  {
    "trxId": "TRX001",
    "invoiceId": "INV-001",
    "name": "Alice Johnson",
    "mobile": "+8801234567890",
    "paymentMethod": "bkash",
    "amount": "1200.00",
    "status": "approved"
  },
  {
    "trxId": "TRX002", 
    "invoiceId": "INV-002",
    "name": "Bob Smith",
    "mobile": "+8801987654321",
    "paymentMethod": "nagad",
    "amount": "850.50",
    "status": "pending"
  }
]`);
  const [batchType, setBatchType] = useState<'pdf' | 'png'>('pdf');
  const [isProcessing, setIsProcessing] = useState(false);
  const [batchResult, setBatchResult] = useState<any>(null);

  const handleBatchGenerate = async () => {
    setIsProcessing(true);
    setBatchResult(null);

    try {
      const invoices = JSON.parse(batchData);
      
      const response = await fetch('/api/invoice-batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          invoices,
          type: batchType
        })
      });

      const result = await response.json();
      setBatchResult(result);

      if (response.ok) {
        toast({
          title: "Batch Generation Complete",
          description: `Generated ${result.summary.successful} out of ${result.summary.total} invoices`,
        });
      } else {
        toast({
          title: "Batch Generation Partial",
          description: `${result.summary.failed} out of ${result.summary.total} failed`,
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error('Batch generation failed:', error);
      toast({
        title: "Batch Generation Failed",
        description: "Invalid JSON format or server error",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAll = async () => {
    if (!batchResult?.results) return;

    for (const result of batchResult.results) {
      if (result.success && result.url) {
        try {
          const response = await fetch(result.url);
          if (response.ok) {
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `${result.trxId}.${batchType}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
            
            // Small delay between downloads
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        } catch (error) {
          console.error(`Failed to download ${result.trxId}:`, error);
        }
      }
    }

    toast({
      title: "Download Complete",
      description: "All available invoices downloaded",
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="bg-[#0f1720] border-[#30363d]">
        <CardHeader>
          <CardTitle className="text-[#c9d1d9]">Batch Invoice Generation</CardTitle>
          <CardDescription className="text-[#8b949e]">
            Generate multiple invoices at once using JSON format
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="batchType" className="text-[#c9d1d9]">Export Format</Label>
            <Tabs value={batchType} onValueChange={(value) => setBatchType(value as 'pdf' | 'png')}>
              <TabsList className="bg-[#0d1117] border-[#30363d] mt-2">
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

          <div>
            <Label htmlFor="batchData" className="text-[#c9d1d9]">Invoice Data (JSON)</Label>
            <textarea
              id="batchData"
              value={batchData}
              onChange={(e) => setBatchData(e.target.value)}
              className="mt-2 w-full h-64 p-3 bg-[#0d1117] border border-[#30363d] rounded-lg text-[#c9d1d9] font-mono text-sm focus:border-[#58a6ff] focus:outline-none"
              placeholder="Enter JSON array of invoices..."
            />
          </div>

          <div className="flex gap-4">
            <Button
              onClick={handleBatchGenerate}
              disabled={isProcessing}
              className="flex-1 bg-[#58a6ff] hover:bg-[#4290e0] text-white disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Generate Batch
                </>
              )}
            </Button>

            {batchResult?.summary?.successful > 0 && (
              <Button
                onClick={downloadAll}
                className="bg-[#238636] hover:bg-[#2ea043] text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Download All ({batchResult.summary.successful})
              </Button>
            )}
          </div>

          {batchResult && (
            <div className="mt-6">
              <h4 className="font-semibold text-[#58a6ff] mb-3">Batch Results</h4>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-[#0d1117] rounded border border-[#30363d] text-center">
                  <p className="text-2xl font-bold text-[#c9d1d9]">{batchResult.summary.total}</p>
                  <p className="text-sm text-[#8b949e]">Total</p>
                </div>
                <div className="p-3 bg-[#0d1117] rounded border border-[#30363d] text-center">
                  <p className="text-2xl font-bold text-green-500">{batchResult.summary.successful}</p>
                  <p className="text-sm text-[#8b949e]">Successful</p>
                </div>
                <div className="p-3 bg-[#0d1117] rounded border border-[#30363d] text-center">
                  <p className="text-2xl font-bold text-red-500">{batchResult.summary.failed}</p>
                  <p className="text-sm text-[#8b949e]">Failed</p>
                </div>
              </div>

              {batchResult.results.length > 0 && (
                <div className="max-h-64 overflow-y-auto">
                  <div className="space-y-2">
                    {batchResult.results.map((result: any, index: number) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-3 rounded border ${
                          result.success
                            ? 'bg-[#0d1117] border-[#30363d]'
                            : 'bg-red-900/20 border-red-500/50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          {result.success ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-500" />
                          )}
                          <span className="text-[#c9d1d9] font-mono">{result.trxId}</span>
                        </div>
                        <div className="text-right">
                          {result.success ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(result.url, '_blank')}
                              className="text-[#58a6ff] hover:text-[#79c0ff]"
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                          ) : (
                            <span className="text-xs text-red-400 max-w-xs truncate" title={result.error}>
                              {result.error}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}