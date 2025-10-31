import Stripe from 'stripe';
import nodemailer from 'nodemailer';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER, 
    pass: process.env.GMAIL_APP_PASSWORD, 
  },
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const config = {
  api: {
    bodyParser: false,
  },
};

async function buffer(readable) {
  const chunks = [];
  for await (const chunk of readable) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  const buf = await buffer(req);
  const sig = req.headers['stripe-signature'];

  let event;

  try {
    event = stripe.webhooks.constructEvent(buf, sig, endpointSecret);
  } catch (err) {
    console.error('⚠️  Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        await handleCheckoutComplete(session);
        break;
      
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        console.log('💰 Payment succeeded:', paymentIntent.id);
        break;

      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        console.log('❌ Payment failed:', failedPayment.id);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
}

async function handleCheckoutComplete(session) {
  console.log('✅ Checkout completed for session:', session.id);

  const customerEmail = session.customer_details.email;
  const customerName = session.customer_details.name || 'Valued Customer';
  const packName = session.metadata.packName || 'Unknown Pack';
  const amountTotal = (session.amount_total / 100).toFixed(2);
  const currency = session.currency.toUpperCase();
  const purchaseDate = new Date(session.created * 1000).toLocaleString();
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
  const receiptHTML = generateReceiptHTML({
    customerName,
    customerEmail,
    packName,
    amountTotal,
    currency,
    purchaseDate,
    sessionId: session.id,
    lineItems: lineItems.data
  });

  try {
    const mailOptions = {
      from: `"Lengua Quest" <${process.env.GMAIL_USER}>`,
      to: customerEmail,
      subject: `Your Lengua Quest Purchase Receipt - ${packName}`,
      html: receiptHTML,
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('📧 Receipt email sent successfully to:', customerEmail);
    console.log('Message ID:', info.messageId);
  } catch (error) {
    console.error('Failed to send receipt email:', error);
  }
}

function generateReceiptHTML({ customerName, customerEmail, packName, amountTotal, currency, purchaseDate, sessionId, lineItems }) {
  const itemsHTML = lineItems.map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">${item.description}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; text-align: right;">${currency} ${(item.amount_total / 100).toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Receipt - Lengua Quest</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f5f5f5; padding: 40px 0;">
        <tr>
          <td align="center">
            <table cellpadding="0" cellspacing="0" border="0" width="600" style="background-color: #ffffff; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">Lengua Quest</h1>
                  <p style="color: #e0e0e0; margin: 10px 0 0 0; font-size: 16px;">Your Language Learning Adventure</p>
                </td>
              </tr>
              
              <!-- Thank You Message -->
              <tr>
                <td style="padding: 40px 40px 20px 40px; text-align: center;">
                  <h2 style="color: #333333; margin: 0 0 10px 0; font-size: 28px;">Thank You for Your Purchase! 🎉</h2>
                  <p style="color: #666666; margin: 0; font-size: 16px; line-height: 1.6;">
                    Hi ${customerName},<br/>
                    Your payment has been successfully processed. Below is your digital receipt.
                  </p>
                </td>
              </tr>
              
              <!-- Receipt Details -->
              <tr>
                <td style="padding: 20px 40px;">
                  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f9f9f9; border-radius: 8px; padding: 20px;">
                    <tr>
                      <td style="padding: 8px 0;">
                        <strong style="color: #333333;">Order Date:</strong>
                        <span style="color: #666666; float: right;">${purchaseDate}</span>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;">
                        <strong style="color: #333333;">Transaction ID:</strong>
                        <span style="color: #666666; float: right; font-family: monospace; font-size: 12px;">${sessionId}</span>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;">
                        <strong style="color: #333333;">Email:</strong>
                        <span style="color: #666666; float: right;">${customerEmail}</span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              
              <!-- Items Table -->
              <tr>
                <td style="padding: 20px 40px;">
                  <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 20px;">Purchase Details</h3>
                  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
                    <thead>
                      <tr style="background-color: #667eea;">
                        <th style="padding: 12px; text-align: left; color: #ffffff; font-weight: 600;">Item</th>
                        <th style="padding: 12px; text-align: center; color: #ffffff; font-weight: 600;">Quantity</th>
                        <th style="padding: 12px; text-align: right; color: #ffffff; font-weight: 600;">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itemsHTML}
                      <tr style="background-color: #f9f9f9;">
                        <td colspan="2" style="padding: 15px; text-align: right; font-weight: bold; font-size: 18px; color: #333333;">Total:</td>
                        <td style="padding: 15px; text-align: right; font-weight: bold; font-size: 18px; color: #667eea;">${currency} ${amountTotal}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              
              <!-- Next Steps -->
              <tr>
                <td style="padding: 20px 40px;">
                  <div style="background-color: #e7f3ff; border-left: 4px solid #667eea; padding: 15px; border-radius: 4px;">
                    <h4 style="color: #333333; margin: 0 0 10px 0; font-size: 16px;">What's Next?</h4>
                    <p style="color: #666666; margin: 0; line-height: 1.6; font-size: 14px;">
                      Your <strong>${packName}</strong> has been added to your account! 
                      Log in to Lengua Quest to start your language learning adventure.
                    </p>
                  </div>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="padding: 30px 40px; text-align: center; background-color: #f9f9f9;">
                  <p style="color: #999999; margin: 0 0 10px 0; font-size: 14px;">
                    Questions? Contact us at 
                    <a href="mailto:support@lenguaquest.com" style="color: #667eea; text-decoration: none;">support@lenguaquest.com</a>
                  </p>
                  <p style="color: #999999; margin: 0; font-size: 12px;">
                    &copy; 2025 Lengua Quest. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}
