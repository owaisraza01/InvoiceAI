import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';
import { requireAuth } from '../middleware/auth.js';
import { checkPlanLimit } from '../middleware/planLimit.js';

const router = Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

router.post('/generate', requireAuth, checkPlanLimit('invoices'), async (req, res) => {
  try {
    const {
      business_name,
      client_name,
      client_email,
      project_description,
      services,
      due_date,
      notes,
      currency,
    } = req.body;

    const prompt = `Generate a professional invoice based on these details:
- Business/Freelancer Name: ${business_name}
- Client Name: ${client_name}
- Client Email: ${client_email}
- Project Description: ${project_description}
- Services: ${JSON.stringify(services)}
- Due Date: ${due_date}
- Notes: ${notes || 'None'}
- Currency: ${currency || 'USD'}

Return ONLY valid JSON (no markdown, no code fences) with these fields:
{
  "invoice_number": "INV-XXXXX",
  "issue_date": "YYYY-MM-DD",
  "due_date": "YYYY-MM-DD",
  "business_name": "...",
  "client_name": "...",
  "client_email": "...",
  "project_description": "...",
  "line_items": [{"description": "...", "quantity": 1, "rate": 100, "amount": 100}],
  "subtotal": 0,
  "tax": 0,
  "total": 0,
  "currency": "USD",
  "payment_terms": "...",
  "notes": "..."
}`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content[0].text;
    let invoiceData;
    try {
      invoiceData = JSON.parse(responseText);
    } catch {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        invoiceData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response as JSON');
      }
    }

    const { data, error } = await supabase.from('invoices').insert({
      user_id: req.user.id,
      client_name,
      client_email,
      invoice_data: invoiceData,
      amount: invoiceData.total,
      currency: currency || 'USD',
      status: 'pending',
    }).select().single();

    if (error) {
      console.error('DB insert error:', error);
      return res.status(500).json({ error: 'Failed to save invoice' });
    }

    res.json({ invoice: data, invoiceData });
  } catch (err) {
    console.error('Invoice generation error:', err);
    res.status(500).json({ error: 'Failed to generate invoice' });
  }
});

router.get('/list', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json({ invoices: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

router.patch('/:id/status', requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const { data, error } = await supabase
      .from('invoices')
      .update({ status })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ invoice: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update invoice status' });
  }
});

export default router;
