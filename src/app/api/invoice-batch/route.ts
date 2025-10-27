import { NextRequest, NextResponse } from 'next/server';

interface BatchInvoiceRequest {
  invoices: Array<{
    trxId: string;
    invoiceId: string;
    name: string;
    mobile: string;
    paymentMethod: string;
    amount: string;
    status: string;
  }>;
  type: 'pdf' | 'png';
}

interface BatchInvoiceResponse {
  success: boolean;
  results: Array<{
    trxId: string;
    success: boolean;
    url?: string;
    error?: string;
  }>;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: BatchInvoiceRequest = await request.json();
    
    // Validate request body
    if (!body.invoices || !Array.isArray(body.invoices)) {
      return NextResponse.json(
        { 
          error: 'Invalid request body', 
          details: 'invoices field must be an array'
        },
        { status: 400 }
      );
    }

    if (!body.type || !['pdf', 'png'].includes(body.type)) {
      return NextResponse.json(
        { 
          error: 'Invalid type', 
          details: 'type must be pdf or png'
        },
        { status: 400 }
      );
    }

    if (body.invoices.length === 0) {
      return NextResponse.json(
        { 
          error: 'Empty invoice list', 
          details: 'At least one invoice is required'
        },
        { status: 400 }
      );
    }

    if (body.invoices.length > 50) {
      return NextResponse.json(
        { 
          error: 'Too many invoices', 
          details: 'Maximum 50 invoices per batch request'
        },
        { status: 400 }
      );
    }

    // Process each invoice
    const results = [];
    let successful = 0;
    let failed = 0;

    for (const invoice of body.invoices) {
      try {
        // Validate individual invoice
        const validation = validateInvoiceData({ ...invoice, type: body.type });
        if (!validation.isValid) {
          results.push({
            trxId: invoice.trxId,
            success: false,
            error: `Validation failed: ${validation.errors.join(', ')}`
          });
          failed++;
          continue;
        }

        // Generate invoice URL
        const params = new URLSearchParams({
          trxId: invoice.trxId,
          invoiceId: invoice.invoiceId,
          name: invoice.name,
          mobile: invoice.mobile,
          paymentMethod: invoice.paymentMethod,
          amount: invoice.amount,
          status: invoice.status,
          type: body.type
        }).toString();

        const url = `/api/invoice?${params}`;
        
        results.push({
          trxId: invoice.trxId,
          success: true,
          url
        });
        successful++;

      } catch (error) {
        results.push({
          trxId: invoice.trxId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        failed++;
      }
    }

    const response: BatchInvoiceResponse = {
      success: failed === 0,
      results,
      summary: {
        total: body.invoices.length,
        successful,
        failed
      }
    };

    return NextResponse.json(response, {
      status: failed === 0 ? 200 : 207, // 207 Multi-Status for partial success
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    });

  } catch (error) {
    console.error('Batch invoice generation error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: 'Failed to process batch request',
        suggestion: 'Please check your request format and try again'
      },
      { status: 500 }
    );
  }
}

// Handle OPTIONS request for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}

function validateInvoiceData(data: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.trxId || data.trxId.trim().length < 3) {
    errors.push('Transaction ID must be at least 3 characters');
  }

  if (!data.invoiceId || data.invoiceId.trim().length < 3) {
    errors.push('Invoice ID must be at least 3 characters');
  }

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Customer name must be at least 2 characters');
  }

  if (!data.amount || isNaN(parseFloat(data.amount)) || parseFloat(data.amount) < 0) {
    errors.push('Amount must be a valid positive number');
  }

  if (!['approved', 'pending', 'failed'].includes(data.status)) {
    errors.push('Status must be approved, pending, or failed');
  }

  if (!['bkash', 'nagad', 'upay'].includes(data.paymentMethod)) {
    errors.push('Payment method must be bkash, nagad, or upay');
  }

  if (!['pdf', 'png'].includes(data.type)) {
    errors.push('Type must be pdf or png');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}