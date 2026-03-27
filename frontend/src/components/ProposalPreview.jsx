export default function ProposalPreview({ data, settings, plan = 'free', template = 'classic' }) {
  const isPaid = plan === 'pro' || plan === 'agency';
  const isAgency = plan === 'agency';

  if (!data) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 flex items-center justify-center min-h-[600px]">
        <div className="text-center text-gray-400">
          <p className="text-lg font-medium">Proposal Preview</p>
          <p className="text-sm mt-1">Fill in the form to see a live preview</p>
        </div>
      </div>
    );
  }

  const brandColor = isPaid ? (settings?.brand_color || '#6C63FF') : '#6C63FF';
  const showLogo = isPaid && settings?.logo_url;
  const companyName = data.freelancer_company || data.freelancer_name || 'Your Company';

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Template: Professional — sidebar accent */}
      {template === 'professional' && (
        <div className="flex">
          <div className="w-2 flex-shrink-0" style={{ backgroundColor: brandColor }} />
          <div className="flex-1">
            <div className="p-6 rounded-lg m-4 mb-0" style={{ backgroundColor: '#1a1a2e' }}>
              <div className="flex justify-between items-center">
                <div>
                  {showLogo && <img src={settings.logo_url} alt="Logo" className="h-8 mb-1.5 object-contain" />}
                  <h2 className="text-base font-bold text-white">{companyName}</h2>
                </div>
                <div className="text-right">
                  <h1 className="text-2xl font-bold" style={{ color: brandColor }}>PROPOSAL</h1>
                  <p className="text-xs text-gray-400 mt-0.5">{data.proposal_number || 'PROP-XXXXX'}</p>
                </div>
              </div>
            </div>
            <div className="p-4 px-6">
              <div className="flex justify-between mb-4">
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Prepared For</p>
                  <p className="font-semibold text-sm text-gray-900">{data.client_name || 'Client Name'}</p>
                  {data.client_company && <p className="text-xs text-gray-500">{data.client_company}</p>}
                </div>
                <p className="text-xs text-gray-500">{data.date || new Date().toISOString().split('T')[0]}</p>
              </div>
              <ProposalTitle data={data} brandColor={brandColor} />
              <ProposalBodyPreview data={data} brandColor={brandColor} />
              <Watermark isPaid={isPaid} isAgency={isAgency} />
            </div>
          </div>
        </div>
      )}

      {/* Template: Modern — colored header band */}
      {template === 'modern' && (
        <>
          <div className="px-8 py-6" style={{ backgroundColor: brandColor }}>
            <div className="flex justify-between items-center">
              <div>
                {showLogo && <img src={settings.logo_url} alt="Logo" className="h-8 mb-1.5 object-contain brightness-200" />}
                <h2 className="text-base font-bold text-white">{companyName}</h2>
              </div>
              <div className="text-right">
                <h1 className="text-3xl font-bold text-white">PROPOSAL</h1>
                <p className="text-xs text-white/70 mt-0.5">{data.proposal_number || 'PROP-XXXXX'}</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-3 rounded-lg" style={{ backgroundColor: brandColor + '10' }}>
                <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: brandColor }}>Prepared For</p>
                <p className="font-semibold text-sm text-gray-900">{data.client_name || 'Client Name'}</p>
                {data.client_company && <p className="text-xs text-gray-500">{data.client_company}</p>}
              </div>
              <div className="p-3 rounded-lg bg-gray-50">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Date</p>
                <p className="text-xs text-gray-600">{data.date || new Date().toISOString().split('T')[0]}</p>
              </div>
            </div>
            <ProposalTitle data={data} brandColor={brandColor} />
            <ProposalBodyPreview data={data} brandColor={brandColor} />
            <Watermark isPaid={isPaid} isAgency={isAgency} />
          </div>
        </>
      )}

      {/* Template: Classic — default */}
      {template !== 'professional' && template !== 'modern' && (
        <div className="p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              {showLogo && <img src={settings.logo_url} alt="Logo" className="h-12 mb-2 object-contain" />}
              <h2 className="text-xl font-bold" style={{ color: brandColor }}>{companyName}</h2>
            </div>
            <div className="text-right">
              <h1 className="text-3xl font-bold text-gray-900">PROPOSAL</h1>
              <p className="text-sm text-gray-500 mt-1">{data.proposal_number || 'PROP-XXXXX'}</p>
              <p className="text-sm text-gray-500">{data.date || new Date().toISOString().split('T')[0]}</p>
            </div>
          </div>
          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Prepared For</p>
            <p className="font-semibold text-gray-900">{data.client_name || 'Client Name'}</p>
            {data.client_company && <p className="text-sm text-gray-500">{data.client_company}</p>}
          </div>
          <ProposalTitle data={data} brandColor={brandColor} />
          <ProposalBodyPreview data={data} brandColor={brandColor} />
          <Watermark isPaid={isPaid} isAgency={isAgency} />
        </div>
      )}
    </div>
  );
}

function ProposalTitle({ data, brandColor }) {
  return (
    <div className="mb-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-2">{data.project_title || 'Project Title'}</h3>
      <div className="h-1 w-20 rounded" style={{ backgroundColor: brandColor }} />
    </div>
  );
}

function ProposalBodyPreview({ data, brandColor }) {
  return (
    <>
      {data.executive_summary && (
        <Section title="Executive Summary" color={brandColor}>
          <p className="text-sm text-gray-700 leading-relaxed">{data.executive_summary}</p>
        </Section>
      )}
      {data.project_understanding && (
        <Section title="Project Understanding" color={brandColor}>
          <p className="text-sm text-gray-700 leading-relaxed">{data.project_understanding}</p>
        </Section>
      )}
      {data.proposed_solution && (
        <Section title="Proposed Solution" color={brandColor}>
          <p className="text-sm text-gray-700 leading-relaxed">{data.proposed_solution}</p>
        </Section>
      )}
      {data.scope_of_work && data.scope_of_work.length > 0 && (
        <Section title="Scope of Work" color={brandColor}>
          <ul className="space-y-2">
            {data.scope_of_work.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5" style={{ backgroundColor: brandColor }}>
                  {i + 1}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {data.timeline && data.timeline.length > 0 && (
        <Section title="Timeline" color={brandColor}>
          <div className="space-y-3">
            {data.timeline.map((phase, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white flex-shrink-0" style={{ backgroundColor: brandColor }}>
                  {i + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{phase.phase}</p>
                  <p className="text-xs text-gray-500">{phase.duration}</p>
                  {phase.deliverables && <p className="text-xs text-gray-600 mt-1">{phase.deliverables}</p>}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
      {data.investment && (
        <Section title="Investment" color={brandColor}>
          {data.investment.breakdown && data.investment.breakdown.length > 0 && (
            <div className="space-y-2 mb-4">
              {data.investment.breakdown.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-700">{item.item}</span>
                  <span className="font-medium text-gray-900">{item.cost}</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-between py-3 border-t-2 text-lg font-bold" style={{ borderColor: brandColor }}>
            <span>Total Investment</span>
            <span style={{ color: brandColor }}>{data.investment.total}</span>
          </div>
          {data.investment.payment_schedule && (
            <p className="text-sm text-gray-500 mt-2">{data.investment.payment_schedule}</p>
          )}
        </Section>
      )}
      {data.terms_and_conditions && data.terms_and_conditions.length > 0 && (
        <Section title="Terms & Conditions" color={brandColor}>
          <ul className="space-y-1">
            {data.terms_and_conditions.map((term, i) => (
              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-gray-400">•</span>
                {term}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {data.call_to_action && (
        <div className="mt-8 p-6 rounded-xl text-center" style={{ backgroundColor: brandColor + '10' }}>
          <p className="text-sm font-medium" style={{ color: brandColor }}>{data.call_to_action}</p>
        </div>
      )}
    </>
  );
}

function Section({ title, color, children }) {
  return (
    <div className="mb-8">
      <h4 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
        <span className="w-1.5 h-6 rounded-full" style={{ backgroundColor: color }} />
        {title}
      </h4>
      {children}
    </div>
  );
}

function Watermark({ isPaid, isAgency }) {
  if (isAgency) return null;
  if (!isPaid) {
    return (
      <div className="mt-6 pt-4 border-t border-dashed border-gray-200 text-center">
        <p className="text-xs text-gray-400">Generated with <span className="font-semibold text-primary">InvoiceAI</span> — Free Plan</p>
        <p className="text-[10px] text-gray-300 mt-0.5">Upgrade to Pro to remove watermark and add your logo</p>
      </div>
    );
  }
  return (
    <div className="mt-6 pt-4 border-t border-dashed border-gray-200 text-center">
      <p className="text-[10px] text-gray-300">Generated with InvoiceAI</p>
    </div>
  );
}
