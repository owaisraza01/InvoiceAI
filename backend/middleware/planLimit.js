import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const PLAN_LIMITS = {
  free: { invoices: 3, proposals: 3 },
  pro: { invoices: Infinity, proposals: Infinity },
  agency: { invoices: Infinity, proposals: Infinity },
};

export function checkPlanLimit(type) {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      const plan = req.user.profile?.plan || 'free';
      const limit = PLAN_LIMITS[plan]?.[type] ?? 3;

      if (limit === Infinity) {
        return next();
      }

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const table = type === 'invoices' ? 'invoices' : 'proposals';

      const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', startOfMonth);

      if (error) {
        console.error('Plan limit check error:', error);
        return res.status(500).json({ error: 'Failed to check plan limits' });
      }

      if (count >= limit) {
        return res.status(403).json({
          error: `Monthly ${type} limit reached (${limit}/${limit}). Upgrade your plan for unlimited access.`,
          limit,
          used: count,
          plan,
        });
      }

      req.planInfo = { plan, limit, used: count };
      next();
    } catch (err) {
      console.error('Plan limit middleware error:', err);
      res.status(500).json({ error: 'Failed to check plan limits' });
    }
  };
}
