import { Crown, Zap, User } from 'lucide-react';

const PLAN_CONFIG = {
  free: { label: 'Free', icon: User, bg: 'bg-dark-600/50 border-dark-500/50', text: 'text-gray-400' },
  pro: { label: 'Pro', icon: Zap, bg: 'bg-neon-cyan/10 border-neon-cyan/20', text: 'text-neon-cyan' },
  agency: { label: 'Agency', icon: Crown, bg: 'bg-neon-violet/10 border-neon-violet/20', text: 'text-neon-violet' },
};

export default function PlanBadge({ plan = 'free' }) {
  const config = PLAN_CONFIG[plan] || PLAN_CONFIG.free;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-300 ${config.bg} ${config.text}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}
