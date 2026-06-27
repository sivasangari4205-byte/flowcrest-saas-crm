import { apiClient } from './client';

export interface Plan {
  name: string;
  price: number;
  seats: number;
  features: string[];
}

export interface Subscription {
  id: string;
  plan: string;
  status: string;
  seatCount: number;
  currentPeriodEnd?: string;
  razorpaySubscriptionId?: string;
}

export interface RazorpayOrder {
  orderId?: string;
  amount: number;
  currency: string;
  keyId: string;
  planKey: string;
  planName: string;
  organizationId: string;
  demo?: boolean;
}

export const billingApi = {
  getPlans: () => apiClient.get<Record<string, Plan>>('/billing/plans').then(r => r.data),
  getSubscription: () => apiClient.get<Subscription>('/billing/subscription').then(r => r.data),
  createOrder: (plan: string) => apiClient.post<RazorpayOrder>('/billing/create-order', { plan }).then(r => r.data),
  verifyPayment: (data: { plan: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
    apiClient.post<Subscription>('/billing/verify-payment', data).then(r => r.data),
  activateDemo: (plan: string) => apiClient.post<Subscription>('/billing/activate-demo', { plan }).then(r => r.data),
  cancel: () => apiClient.delete('/billing/cancel').then(r => r.data),
};
