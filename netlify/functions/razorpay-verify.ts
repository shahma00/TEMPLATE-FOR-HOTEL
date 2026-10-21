// ============================================================================
//  Razorpay payment verification  —  Netlify Function (SCAFFOLD)
// ----------------------------------------------------------------------------
//  WHY THIS EXISTS
//  The browser checkout (src/lib/booking.ts → razorpayVerify) is a SECURE
//  PROTOTYPE that simulates the order/verify steps without charging real money.
//  When you are ready to accept real payments, this function is the
//  AUTHORITATIVE server side: it creates the Razorpay order with your SECRET
//  key (never exposed to the browser) and verifies the payment signature.
//
//  ACTIVATION (do NOT ship the secret to the client):
//   1. npm i razorpay   (add to package.json dependencies)
//   2. Netlify dashboard → Environment variables:
//        RAZORPAY_KEY_ID=rzp_live_xxx      (publishable, also set in site.config)
//        RAZORPAY_SECRET=xxxxxxxxxxxxxxxxx (NEVER in the browser bundle)
//   3. In src/lib/booking.ts, replace razorpayCreateOrder/razorpayVerify with
//      fetch('/.netlify/functions/razorpay-verify', {...}) calls.
//   4. Set SITE.booking.razorpay.enabled = true in src/site.config.ts.
//
//  This scaffold fails closed (returns 500) until RAZORPAY_SECRET is set, so
//  no real charge can happen by accident.
// ============================================================================

import { Handler } from '@netlify/functions'
import crypto from 'crypto'

const SECRET = process.env.RAZORPAY_SECRET
const KEY_ID = process.env.RAZORPAY_KEY_ID || ''

// Fail closed: if the secret is missing we must NOT create/verify payments.
if (!SECRET) {
  console.error('RAZORPAY_SECRET is not set — refusing to process payments.')
}

/**
 * POST /verify
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 * Verifies the signature Razorpay sends after a successful checkout.
 */
export const handler: Handler = async (event) => {
  if (!SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: 'payment unavailable' }) }
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method not allowed' }) }
  }

  let body: any = {}
  try {
    body = event.body ? JSON.parse(event.body) : {}
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'bad request' }) }
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return { statusCode: 400, body: JSON.stringify({ error: 'missing params' }) }
  }

  // Razorpay signature = HMAC-SHA256(order_id + '|' + payment_id, secret)
  const expected = crypto
    .createHmac('sha256', SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex')

  const ok = crypto.timingSafeEqual(
    Buffer.from(expected, 'hex'),
    Buffer.from(razorpay_signature, 'hex'),
  )

  if (!ok) {
    return { statusCode: 400, body: JSON.stringify({ verified: false, error: 'bad signature' }) }
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verified: true, paymentId: razorpay_payment_id, keyId: KEY_ID }),
  }
}
