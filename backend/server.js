import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import invoiceRoutes from './routes/invoice.js';
import proposalRoutes from './routes/proposal.js';
import stripeRoutes from './routes/stripe.js';
import teamRoutes from './routes/team.js';
import apikeysRoutes from './routes/apikeys.js';
import supportRoutes from './routes/support.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }));

app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/invoice', invoiceRoutes);
app.use('/api/proposal', proposalRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/apikeys', apikeysRoutes);
app.use('/api/support', supportRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`InvoiceAI backend running on port ${PORT}`);
});
