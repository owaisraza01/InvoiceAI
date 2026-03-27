import { Link } from 'react-router-dom';
import { FileText, Send, Download, ArrowRight, Check, Zap, Star, Sparkles } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-dark-950">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-neon-cyan/5 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-neon-violet/5 rounded-full blur-[100px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32">
          <div className="text-center max-w-4xl mx-auto animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-neon-cyan/10 text-neon-cyan px-4 py-2 rounded-full text-sm font-medium mb-8 border border-neon-cyan/20">
              <Sparkles className="w-4 h-4" />
              AI-Powered Invoice & Proposal Generator
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-tight tracking-tight">
              Generate Professional{' '}
              <span className="gradient-text">
                Invoices
              </span>{' '}
              in Seconds
            </h1>
            <p className="mt-6 text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Stop spending hours creating invoices and proposals. Let AI handle it — 
              beautifully formatted, professional, and ready to send in seconds.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/signup"
                className="w-full sm:w-auto btn-primary px-8 py-4 text-lg shadow-neon-primary hover:shadow-neon-cyan"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/pricing"
                className="w-full sm:w-auto btn-secondary px-8 py-4 text-lg"
              >
                View Pricing
              </Link>
            </div>
            <p className="mt-4 text-sm text-gray-600">No credit card required · 3 free invoices/month</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-dark-900/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Everything you need to get paid <span className="text-neon-cyan">faster</span>
            </h2>
            <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
              From AI-generated invoices to stunning proposals and one-click PDF exports
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon={<FileText className="w-7 h-7" />}
              title="AI Invoice Generator"
              description="Describe your project, and AI creates a professional, itemized invoice with proper formatting, tax calculations, and payment terms."
              color="neon-cyan"
            />
            <FeatureCard
              icon={<Send className="w-7 h-7" />}
              title="AI Proposal Generator"
              description="Generate compelling project proposals with executive summaries, timelines, scope of work, and pricing — all tailored to your client."
              color="neon-violet"
            />
            <FeatureCard
              icon={<Download className="w-7 h-7" />}
              title="One-Click PDF Export"
              description="Download beautifully formatted PDF invoices and proposals with your logo, brand colors, and payment details — ready to send."
              color="neon-pink"
            />
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-neon-cyan text-neon-cyan" />
              ))}
            </div>
            <p className="text-lg text-gray-400">Trusted by freelancers and small businesses worldwide</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <TestimonialCard
              quote="InvoiceAI saves me hours every week. The AI-generated proposals have actually helped me win more clients!"
              name="Sarah Chen"
              role="Freelance Designer"
            />
            <TestimonialCard
              quote="The PDF exports look incredibly professional. My clients are always impressed with the quality."
              name="James Rodriguez"
              role="Web Developer"
            />
            <TestimonialCard
              quote="Best investment for my small agency. We went from spending 2 hours on proposals to 2 minutes."
              name="Aisha Patel"
              role="Agency Owner"
            />
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-24 relative" id="pricing">
        <div className="absolute inset-0 bg-dark-900/30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-lg text-gray-400">Start free. Upgrade as you grow.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <PricingCard
              name="Free"
              price="$0"
              period="forever"
              features={['3 invoices/month', '3 proposals/month', 'PDF exports', 'Basic templates']}
              cta="Get Started"
              ctaLink="/signup"
            />
            <PricingCard
              name="Pro"
              price="$19"
              period="/month"
              features={['Unlimited invoices', 'Unlimited proposals', 'Custom branding', 'Logo on PDFs', 'Priority support']}
              cta="Start Pro Trial"
              ctaLink="/signup"
              highlighted
            />
            <PricingCard
              name="Agency"
              price="$39"
              period="/month"
              features={['Everything in Pro', 'Multiple users', 'Team management', 'White-label PDFs', 'API access']}
              cta="Contact Sales"
              ctaLink="/signup"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-dark-800 to-neon-violet/10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-neon-cyan/5 rounded-full blur-[100px]" />
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to streamline your invoicing?
          </h2>
          <p className="text-lg text-gray-400 mb-10">
            Join thousands of freelancers who save hours every week with InvoiceAI.
          </p>
          <Link
            to="/signup"
            className="btn-primary px-8 py-4 text-lg shadow-neon-primary"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-950 border-t border-dark-500/30 text-gray-500 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <FileText className="w-6 h-6 text-neon-cyan" />
              <span className="text-white font-bold text-lg">Invoice<span className="text-neon-cyan">AI</span></span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <Link to="/pricing" className="hover:text-neon-cyan transition-colors">Pricing</Link>
              <a href="#" className="hover:text-neon-cyan transition-colors">Privacy</a>
              <a href="#" className="hover:text-neon-cyan transition-colors">Terms</a>
            </div>
            <p className="text-sm">© {new Date().getFullYear()} InvoiceAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }) {
  const colorMap = {
    'neon-cyan': 'text-neon-cyan bg-neon-cyan/10 group-hover:bg-neon-cyan group-hover:shadow-neon-cyan border-neon-cyan/20',
    'neon-violet': 'text-neon-violet bg-neon-violet/10 group-hover:bg-neon-violet group-hover:shadow-neon-violet border-neon-violet/20',
    'neon-pink': 'text-neon-pink bg-neon-pink/10 group-hover:bg-neon-pink group-hover:shadow-neon-violet border-neon-pink/20',
  };
  return (
    <div className="group glass-card p-8 hover:border-neon-cyan/30 hover:shadow-neon-cyan transition-all duration-500 cursor-default">
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-all duration-500 group-hover:text-white ${colorMap[color]}`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </div>
  );
}

function TestimonialCard({ quote, name, role }) {
  return (
    <div className="glass-card p-8 hover:border-neon-cyan/20 transition-all duration-500">
      <div className="flex items-center gap-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-neon-cyan/70 text-neon-cyan/70" />
        ))}
      </div>
      <p className="text-gray-300 leading-relaxed mb-6">"{quote}"</p>
      <div>
        <p className="font-semibold text-white">{name}</p>
        <p className="text-sm text-gray-500">{role}</p>
      </div>
    </div>
  );
}

function PricingCard({ name, price, period, features, cta, ctaLink, highlighted }) {
  return (
    <div className={`relative rounded-2xl p-8 transition-all duration-500 ${highlighted
      ? 'bg-gradient-to-b from-dark-600 to-dark-800 border border-neon-cyan/30 shadow-neon-cyan scale-105'
      : 'glass-card hover:border-dark-500'
    }`}>
      {highlighted && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-neon-cyan to-primary text-white text-xs font-bold px-4 py-1 rounded-full uppercase tracking-wider">
          Most Popular
        </div>
      )}
      <h3 className="text-lg font-bold text-white">{name}</h3>
      <div className="mt-4 mb-6">
        <span className={`text-4xl font-extrabold ${highlighted ? 'text-neon-cyan' : 'text-white'}`}>{price}</span>
        <span className="text-sm text-gray-500 ml-1">{period}</span>
      </div>
      <ul className="space-y-3 mb-8">
        {features.map((f, i) => (
          <li key={i} className="flex items-center gap-3 text-sm">
            <Check className={`w-4 h-4 flex-shrink-0 ${highlighted ? 'text-neon-cyan' : 'text-primary'}`} />
            <span className="text-gray-300">{f}</span>
          </li>
        ))}
      </ul>
      <Link
        to={ctaLink}
        className={`block text-center py-3 rounded-xl font-semibold transition-all duration-300 ${
          highlighted
            ? 'btn-primary'
            : 'bg-dark-600 text-gray-300 border border-dark-500/50 hover:border-neon-cyan/30 hover:text-neon-cyan'
        }`}
      >
        {cta}
      </Link>
    </div>
  );
}
