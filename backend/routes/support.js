import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const PLAN_PRIORITY = {
  free: 'normal',
  pro: 'high',
  agency: 'urgent',
};

const PLAN_RESPONSE_TIME = {
  free: '48 hours',
  pro: '24 hours',
  agency: '4 hours',
};

// Get user's support tickets
router.get('/tickets', requireAuth, async (req, res) => {
  try {
    const { data: tickets, error } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ tickets: tickets || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create support ticket
router.post('/tickets', requireAuth, async (req, res) => {
  try {
    const { subject, message, category = 'general' } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ error: 'Subject and message are required' });
    }

    const plan = req.user.profile?.plan || 'free';
    const email = req.user.profile?.email || req.user.email || '';
    const priority = PLAN_PRIORITY[plan] || 'normal';
    const responseTime = PLAN_RESPONSE_TIME[plan] || '48 hours';

    const { data: ticket, error } = await supabase
      .from('support_tickets')
      .insert({
        user_id: req.user.id,
        email,
        subject,
        message,
        category,
        priority,
        plan,
        status: 'open',
      })
      .select()
      .single();

    if (error) throw error;

    res.json({
      ticket,
      responseTime,
      message: `Ticket created! Expected response time: ${responseTime}`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add reply to ticket
router.post('/tickets/:id/reply', requireAuth, async (req, res) => {
  try {
    const { message } = req.body;
    const { id } = req.params;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Verify ticket belongs to user
    const { data: ticket } = await supabase
      .from('support_tickets')
      .select('id')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const { data: reply, error } = await supabase
      .from('ticket_replies')
      .insert({
        ticket_id: id,
        user_id: req.user.id,
        message,
        is_staff: false,
      })
      .select()
      .single();

    if (error) throw error;

    // Update ticket status
    await supabase
      .from('support_tickets')
      .update({ status: 'awaiting_response', updated_at: new Date().toISOString() })
      .eq('id', id);

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get ticket with replies
router.get('/tickets/:id', requireAuth, async (req, res) => {
  try {
    const { data: ticket, error: ticketError } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (ticketError || !ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const { data: replies } = await supabase
      .from('ticket_replies')
      .select('*')
      .eq('ticket_id', req.params.id)
      .order('created_at', { ascending: true });

    res.json({ ticket, replies: replies || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
