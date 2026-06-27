import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { Subscription } from './billing.entity';
import { OrganizationService } from '../organization/organization.service';

export const PLANS = {
  starter: {
    name: 'Starter',
    price: 99900,       // paise: ₹999/month
    priceDisplay: 999,
    seats: 5,
    razorpayPlanId: '',  // set in .env: RAZORPAY_PLAN_STARTER
    features: ['5 team members', 'Customer tracking', 'Basic pipeline', 'Email support'],
  },
  pro: {
    name: 'Pro',
    price: 299900,      // paise: ₹2999/month
    priceDisplay: 2999,
    seats: 20,
    razorpayPlanId: '',  // set in .env: RAZORPAY_PLAN_PRO
    features: ['20 team members', 'Workflow automation', 'Advanced analytics', 'Email automation', 'Priority support'],
  },
  enterprise: {
    name: 'Enterprise',
    price: 999900,      // paise: ₹9999/month
    priceDisplay: 9999,
    seats: 999,
    razorpayPlanId: '',  // set in .env: RAZORPAY_PLAN_ENTERPRISE
    features: ['Unlimited members', 'Custom workflows', 'API access', 'Dedicated support', 'SSO'],
  },
};

@Injectable()
export class BillingService {
  private razorpay: any;
  private readonly logger = new Logger(BillingService.name);

  constructor(
    @InjectRepository(Subscription) private subRepo: Repository<Subscription>,
    private orgService: OrganizationService,
    private config: ConfigService,
  ) {
    const keyId = this.config.get<string>('RAZORPAY_KEY_ID');
    const keySecret = this.config.get<string>('RAZORPAY_KEY_SECRET');
    if (keyId && keyId !== 'rzp_test_placeholder' && keySecret) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Razorpay = require('razorpay');
      this.razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      this.logger.log('Razorpay initialized');
    } else {
      this.logger.log('Razorpay not configured — running in demo mode');
    }

    // Load plan IDs from env
    PLANS.starter.razorpayPlanId = this.config.get('RAZORPAY_PLAN_STARTER') || '';
    PLANS.pro.razorpayPlanId = this.config.get('RAZORPAY_PLAN_PRO') || '';
    PLANS.enterprise.razorpayPlanId = this.config.get('RAZORPAY_PLAN_ENTERPRISE') || '';
  }

  getPlans() {
    return Object.fromEntries(
      Object.entries(PLANS).map(([k, v]) => [k, {
        name: v.name,
        price: v.priceDisplay,
        seats: v.seats,
        features: v.features,
      }])
    );
  }

  async getSubscription(organizationId: string): Promise<Subscription> {
    return this.createOrGetSubscription(organizationId);
  }

  async createOrGetSubscription(organizationId: string): Promise<Subscription> {
    let sub = await this.subRepo.findOne({ where: { organizationId } });
    if (!sub) {
      sub = this.subRepo.create({ organizationId, plan: 'trialing', status: 'trialing', seatCount: 3 });
      await this.subRepo.save(sub);
    }
    return sub;
  }

  /**
   * Creates a Razorpay order for one-time payment (subscription simulation).
   * For full recurring subscriptions, use createRazorpaySubscription().
   */
  async createOrder(organizationId: string, planKey: string, userEmail: string): Promise<any> {
    const plan = PLANS[planKey as keyof typeof PLANS];
    if (!plan) throw new BadRequestException('Invalid plan');

    if (!this.razorpay) {
      // Demo mode
      return {
        demo: true,
        planKey,
        amount: plan.price,
        currency: 'INR',
        keyId: 'rzp_test_demo',
        organizationId,
      };
    }

    // Create Razorpay order
    const order = await this.razorpay.orders.create({
      amount: plan.price,
      currency: 'INR',
      receipt: `order_${organizationId.slice(0, 8)}_${Date.now()}`,
      notes: { organizationId, plan: planKey, email: userEmail },
    });

    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: this.config.get('RAZORPAY_KEY_ID'),
      planKey,
      planName: plan.name,
      organizationId,
    };
  }

  /**
   * Creates a Razorpay recurring subscription (requires plan IDs set up in Razorpay dashboard).
   */
  async createRazorpaySubscription(organizationId: string, planKey: string): Promise<any> {
    const plan = PLANS[planKey as keyof typeof PLANS];
    if (!plan) throw new BadRequestException('Invalid plan');

    if (!this.razorpay || !plan.razorpayPlanId) {
      return { demo: true, planKey };
    }

    const org = await this.orgService.findOne(organizationId);
    const subscription = await this.razorpay.subscriptions.create({
      plan_id: plan.razorpayPlanId,
      customer_notify: 1,
      total_count: 12,
      notes: { organizationId, plan: planKey, orgName: org.name },
    });

    return {
      subscriptionId: subscription.id,
      keyId: this.config.get('RAZORPAY_KEY_ID'),
      planKey,
      planName: plan.name,
      organizationId,
    };
  }

  /**
   * Verify Razorpay payment signature and activate the plan.
   */
  async verifyAndActivate(
    organizationId: string,
    planKey: string,
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
  ): Promise<Subscription> {
    if (this.razorpay) {
      const keySecret = this.config.get<string>('RAZORPAY_KEY_SECRET')!;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        throw new BadRequestException('Invalid payment signature');
      }
    }

    return this.activatePlan(organizationId, planKey, razorpayPaymentId, razorpayOrderId);
  }

  /**
   * Verify Razorpay subscription payment.
   */
  async verifySubscriptionPayment(
    organizationId: string,
    planKey: string,
    razorpaySubscriptionId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
  ): Promise<Subscription> {
    if (this.razorpay) {
      const keySecret = this.config.get<string>('RAZORPAY_KEY_SECRET')!;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpayPaymentId}|${razorpaySubscriptionId}`)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        throw new BadRequestException('Invalid subscription signature');
      }
    }

    return this.activatePlan(organizationId, planKey, razorpaySubscriptionId, razorpayPaymentId);
  }

  async handleWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!this.razorpay) return;

    const webhookSecret = this.config.get<string>('RAZORPAY_WEBHOOK_SECRET');
    if (webhookSecret) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(payload)
        .digest('hex');
      if (expectedSignature !== signature) {
        throw new BadRequestException('Invalid webhook signature');
      }
    }

    const event = JSON.parse(payload.toString());
    this.logger.log(`Razorpay webhook: ${event.event}`);

    switch (event.event) {
      case 'payment.captured': {
        const payment = event.payload.payment.entity;
        const { organizationId, plan } = payment.notes || {};
        if (organizationId && plan) {
          await this.activatePlan(organizationId, plan, payment.id, payment.order_id);
        }
        break;
      }
      case 'subscription.activated': {
        const sub = event.payload.subscription.entity;
        const { organizationId, plan } = sub.notes || {};
        if (organizationId && plan) {
          await this.activatePlan(organizationId, plan, sub.id, sub.id);
        }
        break;
      }
      case 'subscription.cancelled': {
        const sub = event.payload.subscription.entity;
        const existing = await this.subRepo.findOne({ where: { razorpaySubscriptionId: sub.id } });
        if (existing) {
          existing.status = 'canceled';
          existing.plan = 'trialing';
          await this.subRepo.save(existing);
        }
        break;
      }
    }
  }

  async activatePlan(organizationId: string, planKey: string, paymentId: string, orderId: string): Promise<Subscription> {
    let sub = await this.subRepo.findOne({ where: { organizationId } });
    const plan = PLANS[planKey as keyof typeof PLANS];
    if (!sub) sub = this.subRepo.create({ organizationId });
    sub.plan = planKey;
    sub.status = 'active';
    sub.razorpaySubscriptionId = paymentId;
    sub.razorpayCustomerId = orderId;
    sub.seatCount = plan?.seats || 5;
    sub.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await this.subRepo.save(sub);
    await this.orgService.updatePlan(organizationId, orderId, paymentId, 'active');
    return sub;
  }

  async activatePlanDemo(organizationId: string, planKey: string): Promise<Subscription> {
    return this.activatePlan(organizationId, planKey, 'rzp_demo_pay_' + Date.now(), 'rzp_demo_ord_' + Date.now());
  }

  async cancelSubscription(organizationId: string): Promise<Subscription> {
    const sub = await this.subRepo.findOne({ where: { organizationId } });
    if (!sub) throw new NotFoundException('No active subscription');
    if (this.razorpay && sub.razorpaySubscriptionId && !sub.razorpaySubscriptionId.startsWith('rzp_demo_')) {
      try {
        await this.razorpay.subscriptions.cancel(sub.razorpaySubscriptionId);
      } catch (e) {
        this.logger.warn('Could not cancel Razorpay subscription: ' + e.message);
      }
    }
    sub.status = 'canceled';
    sub.plan = 'trialing';
    return this.subRepo.save(sub);
  }
}
