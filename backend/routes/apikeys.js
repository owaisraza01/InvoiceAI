import express from 'express';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

function generateApiKey() {
  return 'inv_' + crypto.randomBytes(24).toString('hex');
}

// Get user's API keys
router.get('/', requireAuth, async (req, res) => {
  try {
    const plan = req.user.profile?.plan || 'free';
    if (plan !== 'agency') {
      return res.status(403).json({ error: 'API access requires Agency plan' });
    }

    const { data: keys, error } = await supabase
      .from('api_keys')
      .select('id, name, key_prefix, created_at, last_used_at, is_active')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ keys: keys || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new API key
router.post('/', requireAuth, async (req, res) => {
  try {
    const { name = 'Default' } = req.body;
    const plan = req.user.profile?.plan || 'free';

    if (plan !== 'agency') {
      return res.status(403).json({ error: 'API access requires Agency plan' });
    }

    // Limit to 5 keys
    const { count } = await supabase
      .from('api_keys')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.user.id);

    if (count >= 5) {
      return res.status(400).json({ error: 'Maximum 5 API keys allowed' });
    }

    const fullKey = generateApiKey();
    const keyHash = crypto.createHash('sha256').update(fullKey).digest('hex');
    const keyPrefix = fullKey.substring(0, 12) + '...';

    const { data: keyRecord, error } = await supabase
      .from('api_keys')
      .insert({
        user_id: req.user.id,
        name,
        key_hash: keyHash,
        key_prefix: keyPrefix,
        is_active: true,
      })
      .select('id, name, key_prefix, created_at')
      .single();

    if (error) throw error;

    // Return the full key only once (on creation)
    res.json({ key: { ...keyRecord, full_key: fullKey } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Revoke API key
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('api_keys')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
