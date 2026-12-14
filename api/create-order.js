// api/create-order.js - Vercel Serverless Function for Razorpay Order Creation (Birthday Edition)
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_live_U40IbdT5uMc3ZW';
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keySecret) {
    return res.status(503).json({ fallback: true, error: 'Server secret not configured' });
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const receipt = 'bday_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);

    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: 9900, // Server-enforced ₹99 (9900 paise)
        currency: 'INR',
        receipt: receipt,
        notes: {
          app: 'SayByMe',
          service: 'Birthday Surprise Card',
          original_price: '499',
          discount_price: '99',
          offer: '80% OFF Limited-Time Offer'
        }
      })
    });

    const data = await rzpResponse.json();
    if (!rzpResponse.ok) {
      return res.status(rzpResponse.status).json({ error: (data && data.error) || 'Failed to create order' });
    }

    return res.status(200).json({
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      keyId: keyId
    });
  } catch (err) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};
