export default function InvoicePreview({ data, settings, plan = 'free', template = 'classic' }) {
  const isPaid = plan === 'pro' || plan === 'agency';
  const isAgency = plan === 'agency';

  if (!data) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 flex items-center justify-center min-h-[600px]">
        <div className="text-center text-gray-400">
          <p className="text-lg font-medium">Invoice Preview</p>
          <p className="text-sm mt-1">Fill in the form to see a live preview</p>
        </div>
      </div>
    );
  }

  const brandColor = isPaid ? (settings?.brand_color || '#6C63FF') : '#6C63FF';
  const showLogo = isPaid && settings?.logo_url;
  const businessName = data.business_name || settings?.business_name || 'Your Business';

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
                  <h2 className="text-base font-bold text-white">{businessName}</h2>
                  {settings?.email && <p className="text-xs text-gray-400">{settings.email}</p>}
                </div>
                <div className="text-right">
                  <h1 className="text-2xl font-bold" style={{ color: brandColor }}>INVOICE</h1>
                  <p className="text-xs text-gray-400 mt-0.5">{data.invoice_number || 'INV-XXXXX'}</p>
                </div>
              </div>
            </div>
            <div className="p-4 px-6">
              <div className="flex justify-between mb-5">
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Bill To</p>
                  <p className="font-semibold text-sm text-gray-900">{data.client_name || 'Client Name'}</p>
                  {data.client_email && <p className="text-xs text-gray-500">{data.client_email}</p>}
                </div>
                <div className="text-right text-xs text-gray-500">
                  <p>Issued: {data.issue_date || new Date().toISOString().split('T')[0]}</p>
                  <p>Due: {data.due_date || 'TBD'}</p>
                </div>
              </div>
              <InvoiceTablePreview data={data} brandColor={brandColor} />
              <InvoiceTotalsPreview data={data} brandColor={brandColor} />
              <InvoiceNotesPreview data={data} />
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
                <h2 className="text-base font-bold text-white">{businessName}</h2>
                {settings?.email && <p className="text-xs text-white/70">{settings.email}</p>}
              </div>
              <div className="text-right">
                <h1 className="text-3xl font-bold text-white">INVOICE</h1>
                <p className="text-xs text-white/70 mt-0.5">{data.invoice_number || 'INV-XXXXX'}</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-3 rounded-lg" style={{ backgroundColor: brandColor + '10' }}>
                <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: brandColor }}>Bill To</p>
                <p className="font-semibold text-sm text-gray-900">{data.client_name || 'Client Name'}</p>
                {data.client_email && <p className="text-xs text-gray-500">{data.client_email}</p>}
              </div>
              <div className="p-3 rounded-lg bg-gray-50">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Details</p>
                <p className="text-xs text-gray-600">Issued: {data.issue_date || new Date().toISOString().split('T')[0]}</p>
                <p className="text-xs text-gray-600">Due: {data.due_date || 'TBD'}</p>
                <p className="text-xs text-gray-600">Currency: {data.currency || 'USD'}</p>
              </div>
            </div>
            <InvoiceTablePreview data={data} brandColor={brandColor} />
            <InvoiceTotalsPreview data={data} brandColor={brandColor} />
            <InvoiceNotesPreview data={data} />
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
              <h2 className="text-xl font-bold" style={{ color: brandColor }}>{businessName}</h2>
              {settings?.address && <p className="text-sm text-gray-500 mt-1">{settings.address}</p>}
              {settings?.email && <p className="text-sm text-gray-500">{settings.email}</p>}
              {settings?.phone && <p className="text-sm text-gray-500">{settings.phone}</p>}
            </div>
            <div className="text-right">
              <h1 className="text-3xl font-bold text-gray-900">INVOICE</h1>
              <p className="text-sm text-gray-500 mt-1">{data.invoice_number || 'INV-XXXXX'}</p>
              <p className="text-sm text-gray-500">Issued: {data.issue_date || new Date().toISOString().split('T')[0]}</p>
              <p className="text-sm text-gray-500">Due: {data.due_date || 'TBD'}</p>
            </div>
          </div>
          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Bill To</p>
            <p className="font-semibold text-gray-900">{data.client_name || 'Client Name'}</p>
            {data.client_email && <p className="text-sm text-gray-500">{data.client_email}</p>}
          </div>
          <InvoiceTablePreview data={data} brandColor={brandColor} />
          <InvoiceTotalsPreview data={data} brandColor={brandColor} />
          <InvoiceNotesPreview data={data} />
          <Watermark isPaid={isPaid} isAgency={isAgency} />
        </div>
      )}
    </div>
  );
}

function InvoiceTablePreview({ data, brandColor }) {
  return (
    <table className="w-full mb-8">
      <thead>
        <tr style={{ backgroundColor: brandColor + '15' }}>
          <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wider" style={{ color: brandColor }}>Description</th>
          <th className="text-center py-3 px-4 text-xs font-semibold uppercase tracking-wider" style={{ color: brandColor }}>Qty</th>
          <th className="text-right py-3 px-4 text-xs font-semibold uppercase tracking-wider" style={{ color: brandColor }}>Rate</th>
          <th className="text-right py-3 px-4 text-xs font-semibold uppercase tracking-wider" style={{ color: brandColor }}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {(data.line_items || []).map((item, i) => (
          <tr key={i} className="border-b border-gray-100">
            <td className="py-3 px-4 text-sm text-gray-700">{item.description}</td>
            <td className="py-3 px-4 text-sm text-gray-700 text-center">{item.quantity}</td>
            <td className="py-3 px-4 text-sm text-gray-700 text-right">{formatCurrency(item.rate, data.currency)}</td>
            <td className="py-3 px-4 text-sm font-medium text-gray-900 text-right">{formatCurrency(item.amount, data.currency)}</td>
          </tr>
        ))}
        {(!data.line_items || data.line_items.length === 0) && (
          <tr>
            <td colSpan={4} className="py-8 text-center text-gray-400 text-sm">Add services to see line items</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

function InvoiceTotalsPreview({ data, brandColor }) {
  return (
    <div className="flex justify-end mb-8">
      <div className="w-64">
        <div className="flex justify-between py-2 text-sm">
          <span className="text-gray-500">Subtotal</span>
          <span className="font-medium">{formatCurrency(data.subtotal || 0, data.currency)}</span>
        </div>
        <div className="flex justify-between py-2 text-sm">
          <span className="text-gray-500">Tax</span>
          <span className="font-medium">{formatCurrency(data.tax || 0, data.currency)}</span>
        </div>
        <div className="flex justify-between py-3 border-t-2 text-lg font-bold" style={{ borderColor: brandColor }}>
          <span>Total</span>
          <span style={{ color: brandColor }}>{formatCurrency(data.total || 0, data.currency)}</span>
        </div>
      </div>
    </div>
  );
}

function InvoiceNotesPreview({ data }) {
  return (
    <>
      {data.payment_terms && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Payment Terms</p>
          <p className="text-sm text-gray-700">{data.payment_terms}</p>
        </div>
      )}
      {data.notes && (
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Notes</p>
          <p className="text-sm text-gray-700">{data.notes}</p>
        </div>
      )}
    </>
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

function formatCurrency(amount, currency = 'USD') {
  const symbols = { USD: '$', EUR: '€', GBP: '£', PKR: 'Rs ' };
  const symbol = symbols[currency] || '$';
  return `${symbol}${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
