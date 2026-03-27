import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Font,
} from '@react-pdf/renderer';

const base = {
  page: { padding: 40, fontSize: 10, fontFamily: 'Helvetica', color: '#1a1a2e' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  logo: { height: 40, marginBottom: 8, objectFit: 'contain' },
  title: { fontSize: 28, fontFamily: 'Helvetica-Bold', color: '#1a1a2e' },
  subtitle: { fontSize: 9, color: '#888', marginTop: 2 },
  businessName: { fontSize: 14, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  sectionTitle: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginBottom: 8, marginTop: 16 },
  billTo: { backgroundColor: '#f8f8f8', padding: 12, borderRadius: 4, marginBottom: 20 },
  label: { fontSize: 8, color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  clientName: { fontSize: 11, fontFamily: 'Helvetica-Bold' },
  table: { marginBottom: 20 },
  tableHeader: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 8, borderRadius: 4 },
  tableRow: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 8, borderBottomWidth: 0.5, borderBottomColor: '#eee' },
  colDesc: { flex: 3 },
  colQty: { flex: 1, textAlign: 'center' },
  colRate: { flex: 1.5, textAlign: 'right' },
  colAmt: { flex: 1.5, textAlign: 'right' },
  headerText: { fontSize: 8, textTransform: 'uppercase', letterSpacing: 1 },
  totalsContainer: { alignItems: 'flex-end', marginBottom: 20 },
  totalsRow: { flexDirection: 'row', width: 200, justifyContent: 'space-between', paddingVertical: 4 },
  totalLabel: { color: '#666' },
  totalValue: { fontFamily: 'Helvetica-Bold' },
  totalFinal: { flexDirection: 'row', width: 200, justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 2, marginTop: 4 },
  totalFinalLabel: { fontSize: 14, fontFamily: 'Helvetica-Bold' },
  totalFinalValue: { fontSize: 14, fontFamily: 'Helvetica-Bold' },
  noteBox: { backgroundColor: '#f8f8f8', padding: 12, borderRadius: 4, marginTop: 12 },
  noteLabel: { fontSize: 8, color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  noteText: { fontSize: 9, color: '#444', lineHeight: 1.5 },
  proposalSection: { marginBottom: 16 },
  proposalSectionTitle: { fontSize: 13, fontFamily: 'Helvetica-Bold', marginBottom: 6 },
  proposalText: { fontSize: 10, color: '#333', lineHeight: 1.6 },
  listItem: { flexDirection: 'row', marginBottom: 4 },
  listBullet: { width: 16, fontSize: 10, color: '#888' },
  listText: { flex: 1, fontSize: 10, color: '#333', lineHeight: 1.5 },
  phaseBox: { flexDirection: 'row', marginBottom: 6, padding: 8, backgroundColor: '#f8f8f8', borderRadius: 4 },
  phaseNum: { width: 24, height: 24, borderRadius: 4, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  phaseNumText: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#fff' },
  phaseName: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#1a1a2e' },
  phaseDuration: { fontSize: 8, color: '#888', marginTop: 2 },
  phaseDeliverables: { fontSize: 9, color: '#555', marginTop: 2 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  ctaBox: { padding: 16, borderRadius: 4, marginTop: 20, textAlign: 'center' },
  ctaText: { fontSize: 11, textAlign: 'center' },
  footer: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', fontSize: 8, color: '#aaa' },
  watermark: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', fontSize: 7, color: '#ccc' },
};

const styles = StyleSheet.create(base);

function formatCurrency(amount, currency = 'USD') {
  const symbols = { USD: '$', EUR: '€', GBP: '£', PKR: 'Rs ' };
  const symbol = symbols[currency] || '$';
  return `${symbol}${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function InvoicePDF({ data, settings, template = 'classic', plan = 'free' }) {
  const isPaid = plan === 'pro' || plan === 'agency';
  const isAgency = plan === 'agency';
  const brandColor = isPaid ? (settings?.brand_color || '#6C63FF') : '#6C63FF';
  const showLogo = isPaid && settings?.logo_url;
  const showWatermark = !isAgency;

  if (template === 'professional') return <InvoiceProfessional data={data} settings={settings} brandColor={brandColor} showLogo={showLogo} showWatermark={showWatermark} />;
  if (template === 'modern') return <InvoiceModern data={data} settings={settings} brandColor={brandColor} showLogo={showLogo} showWatermark={showWatermark} />;
  return <InvoiceClassic data={data} settings={settings} brandColor={brandColor} showLogo={showLogo} showWatermark={showWatermark} />;
}

function InvoiceClassic({ data, settings, brandColor, showLogo, showWatermark }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            {showLogo && <Image src={settings.logo_url} style={styles.logo} />}
            <Text style={[styles.businessName, { color: brandColor }]}>
              {data.business_name || settings?.business_name || 'Your Business'}
            </Text>
            {settings?.address && <Text style={styles.subtitle}>{settings.address}</Text>}
            {settings?.email && <Text style={styles.subtitle}>{settings.email}</Text>}
            {settings?.phone && <Text style={styles.subtitle}>{settings.phone}</Text>}
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.title}>INVOICE</Text>
            <Text style={styles.subtitle}>{data.invoice_number}</Text>
            <Text style={styles.subtitle}>Issued: {data.issue_date}</Text>
            <Text style={styles.subtitle}>Due: {data.due_date}</Text>
          </View>
        </View>
        <View style={styles.billTo}>
          <Text style={styles.label}>Bill To</Text>
          <Text style={styles.clientName}>{data.client_name}</Text>
          {data.client_email && <Text style={styles.subtitle}>{data.client_email}</Text>}
        </View>
        <InvoiceTable data={data} brandColor={brandColor} />
        <InvoiceTotals data={data} brandColor={brandColor} />
        <InvoiceNotes data={data} />
        {settings?.payment_details && (
          <View style={styles.footer}><Text>Payment Info: {settings.payment_details}</Text></View>
        )}
        {showWatermark && <View style={styles.watermark}><Text>Generated with InvoiceAI</Text></View>}
      </Page>
    </Document>
  );
}

function InvoiceProfessional({ data, settings, brandColor, showLogo, showWatermark }) {
  return (
    <Document>
      <Page size="A4" style={{ ...base.page, paddingLeft: 0, paddingTop: 0 }}>
        <View style={{ flexDirection: 'row', minHeight: '100%' }}>
          {/* Sidebar */}
          <View style={{ width: 8, backgroundColor: brandColor }} />
          <View style={{ flex: 1, paddingLeft: 32, paddingRight: 40, paddingTop: 40 }}>
            {/* Header */}
            <View style={{ backgroundColor: '#1a1a2e', padding: 20, borderRadius: 4, marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  {showLogo && <Image src={settings.logo_url} style={{ height: 30, marginBottom: 6, objectFit: 'contain' }} />}
                  <Text style={{ fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#ffffff' }}>
                    {data.business_name || settings?.business_name || 'Your Business'}
                  </Text>
                  {settings?.email && <Text style={{ fontSize: 8, color: '#aaa', marginTop: 2 }}>{settings.email}</Text>}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 24, fontFamily: 'Helvetica-Bold', color: brandColor }}>INVOICE</Text>
                  <Text style={{ fontSize: 9, color: '#aaa', marginTop: 2 }}>{data.invoice_number}</Text>
                </View>
              </View>
            </View>
            {/* Meta row */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 7, color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>Bill To</Text>
                <Text style={{ fontSize: 11, fontFamily: 'Helvetica-Bold' }}>{data.client_name}</Text>
                {data.client_email && <Text style={{ fontSize: 9, color: '#666' }}>{data.client_email}</Text>}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 8, color: '#888' }}>Issued: {data.issue_date}</Text>
                <Text style={{ fontSize: 8, color: '#888' }}>Due: {data.due_date}</Text>
              </View>
            </View>
            <InvoiceTable data={data} brandColor={brandColor} />
            <InvoiceTotals data={data} brandColor={brandColor} />
            <InvoiceNotes data={data} />
            {settings?.payment_details && (
              <View style={{ marginTop: 'auto', paddingTop: 20 }}>
                <Text style={{ fontSize: 8, color: '#aaa', textAlign: 'center' }}>Payment Info: {settings.payment_details}</Text>
              </View>
            )}
          </View>
        </View>
        {showWatermark && <View style={styles.watermark}><Text>Generated with InvoiceAI</Text></View>}
      </Page>
    </Document>
  );
}

function InvoiceModern({ data, settings, brandColor, showLogo, showWatermark }) {
  return (
    <Document>
      <Page size="A4" style={{ ...base.page, paddingTop: 0 }}>
        {/* Gradient Header Band */}
        <View style={{ backgroundColor: brandColor, paddingVertical: 30, paddingHorizontal: 40, marginHorizontal: -40 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              {showLogo && <Image src={settings.logo_url} style={{ height: 32, marginBottom: 6, objectFit: 'contain' }} />}
              <Text style={{ fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#ffffff' }}>
                {data.business_name || settings?.business_name || 'Your Business'}
              </Text>
              {settings?.email && <Text style={{ fontSize: 8, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>{settings.email}</Text>}
              {settings?.phone && <Text style={{ fontSize: 8, color: 'rgba(255,255,255,0.7)' }}>{settings.phone}</Text>}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 32, fontFamily: 'Helvetica-Bold', color: '#ffffff' }}>INVOICE</Text>
              <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>{data.invoice_number}</Text>
            </View>
          </View>
        </View>
        {/* Info Cards */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 20, marginBottom: 20 }}>
          <View style={{ flex: 1, backgroundColor: brandColor + '10', padding: 12, borderRadius: 6 }}>
            <Text style={{ fontSize: 7, color: brandColor, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>Bill To</Text>
            <Text style={{ fontSize: 11, fontFamily: 'Helvetica-Bold' }}>{data.client_name}</Text>
            {data.client_email && <Text style={{ fontSize: 9, color: '#666' }}>{data.client_email}</Text>}
          </View>
          <View style={{ flex: 1, backgroundColor: '#f8f8f8', padding: 12, borderRadius: 6 }}>
            <Text style={{ fontSize: 7, color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>Details</Text>
            <Text style={{ fontSize: 9, color: '#444' }}>Issued: {data.issue_date}</Text>
            <Text style={{ fontSize: 9, color: '#444' }}>Due: {data.due_date}</Text>
            <Text style={{ fontSize: 9, color: '#444' }}>Currency: {data.currency || 'USD'}</Text>
          </View>
        </View>
        <InvoiceTable data={data} brandColor={brandColor} />
        <InvoiceTotals data={data} brandColor={brandColor} />
        <InvoiceNotes data={data} />
        {settings?.payment_details && (
          <View style={styles.footer}><Text>Payment Info: {settings.payment_details}</Text></View>
        )}
        {showWatermark && <View style={styles.watermark}><Text>Generated with InvoiceAI</Text></View>}
      </Page>
    </Document>
  );
}

function InvoiceTable({ data, brandColor }) {
  return (
    <View style={styles.table}>
      <View style={[styles.tableHeader, { backgroundColor: brandColor + '20' }]}>  
        <Text style={[styles.headerText, styles.colDesc, { color: brandColor }]}>Description</Text>
        <Text style={[styles.headerText, styles.colQty, { color: brandColor }]}>Qty</Text>
        <Text style={[styles.headerText, styles.colRate, { color: brandColor }]}>Rate</Text>
        <Text style={[styles.headerText, styles.colAmt, { color: brandColor }]}>Amount</Text>
      </View>
      {(data.line_items || []).map((item, i) => (
        <View key={i} style={styles.tableRow}>
          <Text style={styles.colDesc}>{item.description}</Text>
          <Text style={styles.colQty}>{item.quantity}</Text>
          <Text style={styles.colRate}>{formatCurrency(item.rate, data.currency)}</Text>
          <Text style={[styles.colAmt, { fontFamily: 'Helvetica-Bold' }]}>{formatCurrency(item.amount, data.currency)}</Text>
        </View>
      ))}
    </View>
  );
}

function InvoiceTotals({ data, brandColor }) {
  return (
    <View style={styles.totalsContainer}>
      <View style={styles.totalsRow}>
        <Text style={styles.totalLabel}>Subtotal</Text>
        <Text style={styles.totalValue}>{formatCurrency(data.subtotal, data.currency)}</Text>
      </View>
      <View style={styles.totalsRow}>
        <Text style={styles.totalLabel}>Tax</Text>
        <Text style={styles.totalValue}>{formatCurrency(data.tax, data.currency)}</Text>
      </View>
      <View style={[styles.totalFinal, { borderTopColor: brandColor }]}>
        <Text style={styles.totalFinalLabel}>Total</Text>
        <Text style={[styles.totalFinalValue, { color: brandColor }]}>{formatCurrency(data.total, data.currency)}</Text>
      </View>
    </View>
  );
}

function InvoiceNotes({ data }) {
  return (
    <>
      {data.payment_terms && (
        <View style={styles.noteBox}>
          <Text style={styles.noteLabel}>Payment Terms</Text>
          <Text style={styles.noteText}>{data.payment_terms}</Text>
        </View>
      )}
      {data.notes && (
        <View style={styles.noteBox}>
          <Text style={styles.noteLabel}>Notes</Text>
          <Text style={styles.noteText}>{data.notes}</Text>
        </View>
      )}
    </>
  );
}

export function ProposalPDF({ data, settings, template = 'classic', plan = 'free' }) {
  const isPaid = plan === 'pro' || plan === 'agency';
  const isAgency = plan === 'agency';
  const brandColor = isPaid ? (settings?.brand_color || '#6C63FF') : '#6C63FF';
  const showLogo = isPaid && settings?.logo_url;
  const showWatermark = !isAgency;
  const companyName = data.freelancer_company || data.freelancer_name || 'Your Company';

  const headerProps = { data, settings, brandColor, showLogo, companyName };

  return (
    <Document>
      <Page size="A4" style={template === 'professional' ? { ...base.page, paddingLeft: 0, paddingTop: 0 } : template === 'modern' ? { ...base.page, paddingTop: 0 } : styles.page}>
        {template === 'professional' && (
          <View style={{ flexDirection: 'row', minHeight: '100%' }}>
            <View style={{ width: 8, backgroundColor: brandColor }} />
            <View style={{ flex: 1, paddingLeft: 32, paddingRight: 40, paddingTop: 40 }}>
              <ProposalHeaderProfessional {...headerProps} />
              <ProposalBody data={data} brandColor={brandColor} />
              {showWatermark && <View style={styles.watermark}><Text>Generated with InvoiceAI</Text></View>}
            </View>
          </View>
        )}
        {template === 'modern' && (
          <>
            <ProposalHeaderModern {...headerProps} />
            <ProposalBody data={data} brandColor={brandColor} />
            {showWatermark && <View style={styles.watermark}><Text>Generated with InvoiceAI</Text></View>}
          </>
        )}
        {template !== 'professional' && template !== 'modern' && (
          <>
            <ProposalHeaderClassic {...headerProps} />
            <ProposalBody data={data} brandColor={brandColor} />
            {showWatermark && <View style={styles.watermark}><Text>Generated with InvoiceAI</Text></View>}
          </>
        )}
      </Page>

      <Page size="A4" style={styles.page}>
        <ProposalPage2 data={data} brandColor={brandColor} showWatermark={showWatermark} />
      </Page>
    </Document>
  );
}

function ProposalHeaderClassic({ data, settings, brandColor, showLogo, companyName }) {
  return (
    <>
      <View style={styles.header}>
        <View>
          {showLogo && <Image src={settings.logo_url} style={styles.logo} />}
          <Text style={[styles.businessName, { color: brandColor }]}>{companyName}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.title}>PROPOSAL</Text>
          <Text style={styles.subtitle}>{data.proposal_number}</Text>
          <Text style={styles.subtitle}>{data.date}</Text>
        </View>
      </View>
      <View style={styles.billTo}>
        <Text style={styles.label}>Prepared For</Text>
        <Text style={styles.clientName}>{data.client_name}</Text>
        {data.client_company && <Text style={styles.subtitle}>{data.client_company}</Text>}
      </View>
      <Text style={{ fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 4 }}>{data.project_title}</Text>
      <View style={{ width: 60, height: 3, backgroundColor: brandColor, borderRadius: 2, marginBottom: 20 }} />
    </>
  );
}

function ProposalHeaderProfessional({ data, settings, brandColor, showLogo, companyName }) {
  return (
    <>
      <View style={{ backgroundColor: '#1a1a2e', padding: 20, borderRadius: 4, marginBottom: 24 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            {showLogo && <Image src={settings.logo_url} style={{ height: 30, marginBottom: 6, objectFit: 'contain' }} />}
            <Text style={{ fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#ffffff' }}>{companyName}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 24, fontFamily: 'Helvetica-Bold', color: brandColor }}>PROPOSAL</Text>
            <Text style={{ fontSize: 9, color: '#aaa', marginTop: 2 }}>{data.proposal_number}</Text>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
        <View>
          <Text style={{ fontSize: 7, color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>Prepared For</Text>
          <Text style={{ fontSize: 11, fontFamily: 'Helvetica-Bold' }}>{data.client_name}</Text>
          {data.client_company && <Text style={{ fontSize: 9, color: '#666' }}>{data.client_company}</Text>}
        </View>
        <Text style={{ fontSize: 8, color: '#888' }}>{data.date}</Text>
      </View>
      <Text style={{ fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 4 }}>{data.project_title}</Text>
      <View style={{ width: 60, height: 3, backgroundColor: brandColor, borderRadius: 2, marginBottom: 20 }} />
    </>
  );
}

function ProposalHeaderModern({ data, settings, brandColor, showLogo, companyName }) {
  return (
    <>
      <View style={{ backgroundColor: brandColor, paddingVertical: 30, paddingHorizontal: 40, marginHorizontal: -40 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            {showLogo && <Image src={settings.logo_url} style={{ height: 32, marginBottom: 6, objectFit: 'contain' }} />}
            <Text style={{ fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#ffffff' }}>{companyName}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 32, fontFamily: 'Helvetica-Bold', color: '#ffffff' }}>PROPOSAL</Text>
            <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>{data.proposal_number}</Text>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 20, marginBottom: 16 }}>
        <View style={{ flex: 1, backgroundColor: brandColor + '10', padding: 12, borderRadius: 6 }}>
          <Text style={{ fontSize: 7, color: brandColor, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>Prepared For</Text>
          <Text style={{ fontSize: 11, fontFamily: 'Helvetica-Bold' }}>{data.client_name}</Text>
          {data.client_company && <Text style={{ fontSize: 9, color: '#666' }}>{data.client_company}</Text>}
        </View>
        <View style={{ flex: 1, backgroundColor: '#f8f8f8', padding: 12, borderRadius: 6 }}>
          <Text style={{ fontSize: 7, color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>Date</Text>
          <Text style={{ fontSize: 10, color: '#444' }}>{data.date}</Text>
        </View>
      </View>
      <Text style={{ fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 4 }}>{data.project_title}</Text>
      <View style={{ width: 60, height: 3, backgroundColor: brandColor, borderRadius: 2, marginBottom: 20 }} />
    </>
  );
}

function ProposalBody({ data, brandColor }) {
  return (
    <>
      {data.executive_summary && (
        <View style={styles.proposalSection}>
          <Text style={[styles.proposalSectionTitle, { color: brandColor }]}>Executive Summary</Text>
          <Text style={styles.proposalText}>{data.executive_summary}</Text>
        </View>
      )}
      {data.project_understanding && (
        <View style={styles.proposalSection}>
          <Text style={[styles.proposalSectionTitle, { color: brandColor }]}>Project Understanding</Text>
          <Text style={styles.proposalText}>{data.project_understanding}</Text>
        </View>
      )}
      {data.proposed_solution && (
        <View style={styles.proposalSection}>
          <Text style={[styles.proposalSectionTitle, { color: brandColor }]}>Proposed Solution</Text>
          <Text style={styles.proposalText}>{data.proposed_solution}</Text>
        </View>
      )}
      {data.scope_of_work && data.scope_of_work.length > 0 && (
        <View style={styles.proposalSection}>
          <Text style={[styles.proposalSectionTitle, { color: brandColor }]}>Scope of Work</Text>
          {data.scope_of_work.map((item, i) => (
            <View key={i} style={styles.listItem}>
              <Text style={styles.listBullet}>•</Text>
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
}

function ProposalPage2({ data, brandColor, showWatermark }) {
  return (
    <>
      {data.timeline && data.timeline.length > 0 && (
        <View style={styles.proposalSection}>
          <Text style={[styles.proposalSectionTitle, { color: brandColor }]}>Timeline</Text>
          {data.timeline.map((phase, i) => (
            <View key={i} style={styles.phaseBox}>
              <View style={[styles.phaseNum, { backgroundColor: brandColor }]}>
                <Text style={styles.phaseNumText}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.phaseName}>{phase.phase}</Text>
                <Text style={styles.phaseDuration}>{phase.duration}</Text>
                {phase.deliverables && <Text style={styles.phaseDeliverables}>{phase.deliverables}</Text>}
              </View>
            </View>
          ))}
        </View>
      )}
      {data.investment && (
        <View style={styles.proposalSection}>
          <Text style={[styles.proposalSectionTitle, { color: brandColor }]}>Investment</Text>
          {data.investment.breakdown && data.investment.breakdown.map((item, i) => (
            <View key={i} style={styles.breakdownRow}>
              <Text style={{ color: '#333' }}>{item.item}</Text>
              <Text style={{ fontFamily: 'Helvetica-Bold' }}>{item.cost}</Text>
            </View>
          ))}
          <View style={[styles.totalFinal, { borderTopColor: brandColor, marginTop: 8 }]}>
            <Text style={styles.totalFinalLabel}>Total Investment</Text>
            <Text style={[styles.totalFinalValue, { color: brandColor }]}>{data.investment.total}</Text>
          </View>
          {data.investment.payment_schedule && (
            <Text style={{ fontSize: 9, color: '#666', marginTop: 4 }}>{data.investment.payment_schedule}</Text>
          )}
        </View>
      )}
      {data.terms_and_conditions && data.terms_and_conditions.length > 0 && (
        <View style={styles.proposalSection}>
          <Text style={[styles.proposalSectionTitle, { color: brandColor }]}>Terms & Conditions</Text>
          {data.terms_and_conditions.map((term, i) => (
            <View key={i} style={styles.listItem}>
              <Text style={styles.listBullet}>•</Text>
              <Text style={styles.listText}>{term}</Text>
            </View>
          ))}
        </View>
      )}
      {data.call_to_action && (
        <View style={[styles.ctaBox, { backgroundColor: brandColor + '15' }]}>
          <Text style={[styles.ctaText, { color: brandColor }]}>{data.call_to_action}</Text>
        </View>
      )}
      {showWatermark && <View style={styles.watermark}><Text>Generated with InvoiceAI</Text></View>}
    </>
  );
}
