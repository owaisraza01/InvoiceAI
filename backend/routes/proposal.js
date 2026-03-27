import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';
import { requireAuth } from '../middleware/auth.js';
import { checkPlanLimit } from '../middleware/planLimit.js';

const router = Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

router.post('/generate', requireAuth, checkPlanLimit('proposals'), async (req, res) => {
  try {
    const {
      your_name,
      your_company,
      client_name,
      client_company,
      project_title,
      project_description,
      budget_range,
      timeline,
      experience,
    } = req.body;

    const prompt = `Generate a professional project proposal for a freelancer with these details:
- Freelancer/Company: ${your_name} (${your_company || 'Independent'})
- Client: ${client_name} (${client_company || ''})
- Project Title: ${project_title}
- Project Description: ${project_description}
- Budget Range: ${budget_range}
- Timeline: ${timeline}
- Relevant Experience: ${experience || 'Not specified'}

Include: Executive Summary, Project Understanding, Proposed Solution, Scope of Work, Timeline, Investment/Pricing, Terms & Conditions, Call to Action.

Return ONLY valid JSON (no markdown, no code fences) with this structure:
{
  "proposal_number": "PROP-XXXXX",
  "date": "YYYY-MM-DD",
  "freelancer_name": "...",
  "freelancer_company": "...",
  "client_name": "...",
  "client_company": "...",
  "project_title": "...",
  "executive_summary": "...",
  "project_understanding": "...",
  "proposed_solution": "...",
  "scope_of_work": ["item1", "item2", ...],
  "timeline": [{"phase": "...", "duration": "...", "deliverables": "..."}],
  "investment": {"total": "...", "breakdown": [{"item": "...", "cost": "..."}], "payment_schedule": "..."},
  "terms_and_conditions": ["term1", "term2", ...],
  "call_to_action": "..."
}`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content[0].text;
    let proposalData;
    try {
      proposalData = JSON.parse(responseText);
    } catch {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        proposalData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response as JSON');
      }
    }

    const { data, error } = await supabase.from('proposals').insert({
      user_id: req.user.id,
      client_name,
      project_title,
      proposal_data: proposalData,
      budget: budget_range,
    }).select().single();

    if (error) {
      console.error('DB insert error:', error);
      return res.status(500).json({ error: 'Failed to save proposal' });
    }

    res.json({ proposal: data, proposalData });
  } catch (err) {
    console.error('Proposal generation error:', err);
    res.status(500).json({ error: 'Failed to generate proposal' });
  }
});

router.get('/list', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('proposals')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json({ proposals: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch proposals' });
  }
});

export default router;
