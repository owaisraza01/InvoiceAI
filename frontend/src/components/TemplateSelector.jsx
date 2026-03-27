import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

const TEMPLATES = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Clean and minimal',
    free: true,
    colors: ['#f8f8f8', '#6C63FF', '#1a1a2e'],
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Bold headers with sidebar accent',
    free: false,
    colors: ['#1a1a2e', '#6C63FF', '#ffffff'],
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Gradient header with card layout',
    free: false,
    colors: ['#6C63FF', '#8B5CF6', '#ffffff'],
  },
];

export default function TemplateSelector({ selected, onSelect, plan = 'free' }) {
  const isPaid = plan === 'pro' || plan === 'agency';

  return (
    <div className="glass-card p-6">
      <h2 className="text-lg font-bold text-white mb-4">Template Style</h2>
      <div className="grid grid-cols-3 gap-3">
        {TEMPLATES.map((t) => {
          const locked = !t.free && !isPaid;
          const isSelected = selected === t.id;

          return (
            <button
              key={t.id}
              onClick={() => !locked && onSelect(t.id)}
              className={`relative rounded-xl border-2 p-3 text-left transition-all duration-300 ${
                isSelected
                  ? 'border-neon-cyan/50 bg-neon-cyan/5 shadow-sm shadow-neon-cyan/10'
                  : locked
                    ? 'border-dark-500/30 bg-dark-800/50 opacity-50 cursor-not-allowed'
                    : 'border-dark-500/30 hover:border-neon-cyan/30 cursor-pointer bg-dark-800/30'
              }`}
            >
              {locked && (
                <div className="absolute top-2 right-2">
                  <Lock className="w-3.5 h-3.5 text-gray-600" />
                </div>
              )}
              {/* Mini preview */}
              <div className="h-16 rounded-lg overflow-hidden mb-2 border border-dark-500/30">
                <TemplatePreviewMini colors={t.colors} templateId={t.id} />
              </div>
              <p className="text-xs font-semibold text-white">{t.name}</p>
              <p className="text-[10px] text-gray-500">{t.description}</p>
              {locked && (
                <p className="text-[10px] text-neon-cyan font-medium mt-1">Pro+</p>
              )}
            </button>
          );
        })}
      </div>
      {!isPaid && (
        <div className="mt-3 text-center">
          <Link to="/pricing" className="text-xs text-neon-cyan font-medium hover:underline">
            Upgrade to unlock all templates
          </Link>
        </div>
      )}
    </div>
  );
}

function TemplatePreviewMini({ colors, templateId }) {
  if (templateId === 'classic') {
    return (
      <div className="h-full p-1.5 bg-white">
        <div className="flex justify-between mb-1">
          <div className="w-8 h-1.5 rounded" style={{ backgroundColor: colors[1] }} />
          <div className="w-6 h-2 rounded text-[4px] font-bold text-gray-400">INV</div>
        </div>
        <div className="w-full h-1 rounded mb-1" style={{ backgroundColor: colors[0] }} />
        <div className="w-full h-1 rounded mb-0.5" style={{ backgroundColor: '#f0f0f0' }} />
        <div className="w-full h-1 rounded mb-0.5" style={{ backgroundColor: '#f0f0f0' }} />
        <div className="w-3/4 h-1 rounded" style={{ backgroundColor: '#f0f0f0' }} />
      </div>
    );
  }
  if (templateId === 'professional') {
    return (
      <div className="h-full flex">
        <div className="w-2" style={{ backgroundColor: colors[1] }} />
        <div className="flex-1 p-1.5 bg-white">
          <div className="w-10 h-2 rounded mb-1" style={{ backgroundColor: colors[0] }} />
          <div className="w-full h-1 rounded mb-0.5" style={{ backgroundColor: '#f0f0f0' }} />
          <div className="w-full h-1 rounded mb-0.5" style={{ backgroundColor: '#f0f0f0' }} />
          <div className="w-2/3 h-1 rounded" style={{ backgroundColor: '#f0f0f0' }} />
        </div>
      </div>
    );
  }
  // modern
  return (
    <div className="h-full bg-white">
      <div className="h-5 rounded-b-lg" style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }} />
      <div className="p-1.5">
        <div className="w-full h-1 rounded mb-0.5" style={{ backgroundColor: '#f0f0f0' }} />
        <div className="w-full h-1 rounded mb-0.5" style={{ backgroundColor: '#f0f0f0' }} />
        <div className="w-2/3 h-1 rounded" style={{ backgroundColor: '#f0f0f0' }} />
      </div>
    </div>
  );
}

export { TEMPLATES };
