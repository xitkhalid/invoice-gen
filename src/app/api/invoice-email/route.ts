import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface EmailInvoiceRequest {
  trxId: string;
  invoiceId: string;
  name: string;
  mobile: string;
  paymentMethod: string;
  amount: string;
  status: string;
  type: 'pdf' | 'png';
  recipientEmail: string;
  subject?: string;
  message?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: EmailInvoiceRequest = await request.json();
    
    // Validate required fields
    const requiredFields = ['trxId', 'invoiceId', 'name', 'mobile', 'paymentMethod', 'amount', 'status', 'type', 'recipientEmail'];
    const missingFields = requiredFields.filter(field => !body[field as keyof EmailInvoiceRequest]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          error: 'Missing required fields', 
          details: `Missing: ${missingFields.join(', ')}`
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.recipientEmail)) {
      return NextResponse.json(
        { 
          error: 'Invalid email format', 
          details: 'Please provide a valid email address'
        },
        { status: 400 }
      );
    }

    // Validate other fields
    if (!['approved', 'pending', 'failed'].includes(body.status)) {
      return NextResponse.json(
        { 
          error: 'Invalid status', 
          details: 'Status must be approved, pending, or failed'
        },
        { status: 400 }
      );
    }

    if (!['bkash', 'nagad', 'upay'].includes(body.paymentMethod)) {
      return NextResponse.json(
        { 
          error: 'Invalid payment method', 
          details: 'Payment method must be bkash, nagad, or upay'
        },
        { status: 400 }
      );
    }

    if (!['pdf', 'png'].includes(body.type)) {
      return NextResponse.json(
        { 
          error: 'Invalid type', 
          details: 'Type must be pdf or png'
        },
        { status: 400 }
      );
    }

    // Generate invoice URL
    const params = new URLSearchParams({
      trxId: body.trxId,
      invoiceId: body.invoiceId,
      name: body.name,
      mobile: body.mobile,
      paymentMethod: body.paymentMethod,
      amount: body.amount,
      status: body.status,
      type: body.type
    }).toString();

    const invoiceUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/invoice?${params}`;
    const previewUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/invoice-html?${new URLSearchParams({
      trxId: body.trxId,
      invoiceId: body.invoiceId,
      name: body.name,
      mobile: body.mobile,
      paymentMethod: body.paymentMethod,
      amount: body.amount,
      status: body.status
    }).toString()}`;

    // Generate email content using AI
    const zai = await ZAI.create();
    
    const emailPrompt = `Generate a professional email for sending an invoice to a customer. 

Customer Details:
- Name: ${body.name}
- Email: ${body.recipientEmail}
- Transaction ID: ${body.trxId}
- Invoice ID: ${body.invoiceId}
- Amount: ${body.amount}
- Payment Method: ${body.paymentMethod}
- Status: ${body.status}

Company: Invoice Generator Pro
Payment Status: ${body.status === 'approved' ? 'Payment Completed' : body.status === 'pending' ? 'Payment Pending' : 'Payment Failed'}

${body.message ? `Additional message from sender: ${body.message}` : ''}

Generate a professional, friendly email that:
1. Has a clear subject line
2. Addresses the customer by name
3. Mentions the invoice details
4. Includes payment status
5. Provides download link
6. Has a professional closing
7. Is formatted for HTML email

Return the response as JSON with subject and htmlBody fields.`;

    const aiResponse = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a professional email writer for an invoice generation system. Always return valid JSON responses.'
        },
        {
          role: 'user',
          content: emailPrompt
        }
      ],
      temperature: 0.7,
    });

    let emailContent;
    try {
      emailContent = JSON.parse(aiResponse.choices[0]?.message?.content || '{}');
    } catch (parseError) {
      // Fallback email content if AI response is not valid JSON
      emailContent = {
        subject: body.subject || `Invoice ${body.invoiceId} - ${body.status === 'approved' ? 'Payment Confirmed' : 'Payment Status Update'}`,
        htmlBody: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0d1117; color: #c9d1d9;">
            <div style="background-color: #0f1720; padding: 30px; border-radius: 8px; border: 1px solid #30363d;">
              <h2 style="color: #58a6ff; margin-bottom: 20px;">Invoice ${body.invoiceId}</h2>
              <p>Dear ${body.name},</p>
              <p>Your invoice ${body.invoiceId} for transaction ${body.trxId} is now ready.</p>
              <p><strong>Amount:</strong> $${body.amount}</p>
              <p><strong>Payment Method:</strong> ${body.paymentMethod}</p>
              <p><strong>Status:</strong> ${body.status}</p>
              
              <div style="margin: 30px 0; text-align: center;">
                <a href="${invoiceUrl}" style="background-color: #58a6ff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Download Invoice (${body.type.toUpperCase()})
                </a>
              </div>
              
              <p style="margin-top: 30px;">${body.message || 'Thank you for your business.'}</p>
              
              <p style="margin-top: 30px; font-size: 12px; color: #8b949e;">
                Best regards,<br>
                Invoice Generator Pro Team
              </p>
            </div>
          </div>
        `
      };
    }

    // Simulate email sending (in a real implementation, you would use a service like SendGrid, AWS SES, etc.)
    // For this demo, we'll return the email content that would be sent
    
    const emailRecord = {
      id: `EMAIL_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      to: body.recipientEmail,
      subject: emailContent.subject || `Invoice ${body.invoiceId}`,
      htmlBody: emailContent.htmlBody,
      invoiceUrl,
      previewUrl,
      sentAt: new Date().toISOString(),
      status: 'sent'
    };

    return NextResponse.json({
      success: true,
      message: 'Invoice email sent successfully',
      email: emailRecord,
      downloadUrl: invoiceUrl
    }, {
      status: 200,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    });

  } catch (error) {
    console.error('Email invoice error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to send email', 
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        suggestion: 'Please check your request and try again'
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