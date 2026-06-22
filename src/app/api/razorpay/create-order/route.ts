import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, currency = "INR" } = body;

    if (!amount) {
      return NextResponse.json({ error: 'Amount is required' }, { status: 400 });
    }

    const key_id = process.env.NEXT_PUBLIC_RAZORPAY_PUBLISHABLE_KEY;
    const key_secret = process.env.RAZORPAY_SECRET_KEY;

    if (!key_id || !key_secret || key_id.includes('your_')) {
      // Mock mode if keys are not configured
      console.warn("Razorpay keys not configured, returning mock order.");
      return NextResponse.json({
        id: `order_mock_${Math.floor(Math.random() * 1000000)}`,
        amount: Math.round(amount * 100),
        currency,
        mock: true
      });
    }

    const razorpay = new Razorpay({
      key_id,
      key_secret,
    });

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects amount in paise (smallest currency unit)
      currency,
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json(order);
  } catch (error: any) {
    console.error("Razorpay Order Creation Error:", error);
    return NextResponse.json(
      { error: 'Failed to create Razorpay order', details: error.message },
      { status: 500 }
    );
  }
}
