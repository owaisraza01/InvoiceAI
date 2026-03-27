import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

// Get team members
router.get('/members', requireAuth, async (req, res) => {
  try {
    const plan = req.user.profile?.plan || 'free';
    if (plan !== 'agency') {
      return res.status(403).json({ error: 'Team management requires Agency plan' });
    }

    const { data: members, error } = await supabase
      .from('team_members')
      .select('*')
      .eq('owner_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ members: members || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Invite team member
router.post('/invite', requireAuth, async (req, res) => {
  try {
    const { email, role = 'member', name = '' } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const plan = req.user.profile?.plan || 'free';
    if (plan !== 'agency') {
      return res.status(403).json({ error: 'Team management requires Agency plan' });
    }

    // Check if already invited
    const { data: existing } = await supabase
      .from('team_members')
      .select('id')
      .eq('owner_id', req.user.id)
      .eq('email', email)
      .single();

    if (existing) {
      return res.status(400).json({ error: 'This email is already on your team' });
    }

    // Count current members (limit to 10 for agency)
    const { count } = await supabase
      .from('team_members')
      .select('*', { count: 'exact', head: true })
      .eq('owner_id', req.user.id);

    if (count >= 10) {
      return res.status(400).json({ error: 'Maximum 10 team members allowed' });
    }

    const { data: member, error } = await supabase
      .from('team_members')
      .insert({
        owner_id: req.user.id,
        email,
        name,
        role,
        status: 'invited',
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ member });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update team member role
router.put('/members/:id', requireAuth, async (req, res) => {
  try {
    const { role } = req.body;
    const { id } = req.params;

    const { data: member, error } = await supabase
      .from('team_members')
      .update({ role })
      .eq('id', id)
      .eq('owner_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ member });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove team member
router.delete('/members/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', id)
      .eq('owner_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
