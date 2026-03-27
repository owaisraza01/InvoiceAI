export const PLAN_FEATURES = {
  free: {
    invoicesPerMonth: 3,
    proposalsPerMonth: 3,
    customBranding: false,
    logoOnPdf: false,
    brandColors: false,
    customTemplates: false,
    prioritySupport: false,
    multipleUsers: false,
    whiteLabelPdf: false,
    apiAccess: false,
  },
  pro: {
    invoicesPerMonth: Infinity,
    proposalsPerMonth: Infinity,
    customBranding: true,
    logoOnPdf: true,
    brandColors: true,
    customTemplates: true,
    prioritySupport: true,
    multipleUsers: false,
    whiteLabelPdf: false,
    apiAccess: false,
  },
  agency: {
    invoicesPerMonth: Infinity,
    proposalsPerMonth: Infinity,
    customBranding: true,
    logoOnPdf: true,
    brandColors: true,
    customTemplates: true,
    prioritySupport: true,
    multipleUsers: true,
    whiteLabelPdf: true,
    apiAccess: true,
  },
};

export function getFeatures(plan = 'free') {
  return PLAN_FEATURES[plan] || PLAN_FEATURES.free;
}

export function canUseFeature(plan, feature) {
  const features = getFeatures(plan);
  return !!features[feature];
}

export function isPaid(plan) {
  return plan === 'pro' || plan === 'agency';
}
