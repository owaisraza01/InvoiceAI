import { Router } from 'express';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const PRICE_MAP = {
  pro: 'price_pro_monthly',
  agency: 'price_agency_monthly',
};

router.post('/create-checkout', requireAuth, async (req, res) => {
  try {
    const { plan } = req.body;

    if (!['pro', 'agency'].includes(plan)) {
      return res.status(400).json({ error: 'Invalid plan selected' });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: PRICE_MAP[plan],
          quantity: 1,
        },
      ],
      metadata: {
        user_id: req.user.id,
        plan,
      },
      customer_email: req.user.email,
      success_url: `${req.headers.origin || 'http://localhost:5173'}/dashboard?checkout=success`,
      cancel_url: `${req.headers.origin || 'http://localhost:5173'}/pricing?checkout=cancelled`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe checkout error:', err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

router.post('/webhook', async (req, res) => {
  let event;

  try {
    const sig = req.headers['stripe-signature'];
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const { user_id, plan } = session.metadata;

        if (user_id && plan) {
          const expiresAt = new Date();
          expiresAt.setMonth(expiresAt.getMonth() + 1);

          await supabase
            .from('users')
            .update({
              plan,
              plan_expires_at: expiresAt.toISOString(),
            })
            .eq('id', user_id);

          console.log(`User ${user_id} upgraded to ${plan}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const sessions = await stripe.checkout.sessions.list({
          subscription: subscription.id,
          limit: 1,
        });

        if (sessions.data.length > 0) {
          const userId = sessions.data[0].metadata?.user_id;
          if (userId) {
            await supabase
              .from('users')
              .update({ plan: 'free', plan_expires_at: null })
              .eq('id', userId);
            console.log(`User ${userId} downgraded to free`);
          }
        }
        break;
      }
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook handler error:', err);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

export default router;
