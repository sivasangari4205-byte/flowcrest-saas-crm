import { Controller, Get, Post, Body, Delete, Req, Res, Headers, RawBodyRequest } from '@nestjs/common';
import { Request, Response } from 'express';
import { BillingService } from './billing.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { Public } from '../common/decorators/public.decorator';

@Controller('billing')
export class BillingController {
  constructor(private billingService: BillingService) {}

  @Get('plans')
  getPlans() {
    return this.billingService.getPlans();
  }

  @Get('subscription')
  getSubscription(@CurrentUser('organizationId') orgId: string) {
    return this.billingService.getSubscription(orgId);
  }

  /** Create a Razorpay order (one-time payment flow) */
  @Roles(Role.ADMIN, Role.OWNER)
  @Post('create-order')
  createOrder(
    @CurrentUser('organizationId') orgId: string,
    @CurrentUser('email') email: string,
    @Body('plan') plan: string,
  ) {
    return this.billingService.createOrder(orgId, plan, email);
  }

  /** Create a Razorpay subscription (recurring billing flow) */
  @Roles(Role.ADMIN, Role.OWNER)
  @Post('create-subscription')
  createSubscription(
    @CurrentUser('organizationId') orgId: string,
    @Body('plan') plan: string,
  ) {
    return this.billingService.createRazorpaySubscription(orgId, plan);
  }

  /** Verify one-time payment after Razorpay checkout */
  @Roles(Role.ADMIN, Role.OWNER)
  @Post('verify-payment')
  verifyPayment(
    @CurrentUser('organizationId') orgId: string,
    @Body('plan') plan: string,
    @Body('razorpay_order_id') orderId: string,
    @Body('razorpay_payment_id') paymentId: string,
    @Body('razorpay_signature') signature: string,
  ) {
    return this.billingService.verifyAndActivate(orgId, plan, orderId, paymentId, signature);
  }

  /** Verify subscription payment after Razorpay checkout */
  @Roles(Role.ADMIN, Role.OWNER)
  @Post('verify-subscription')
  verifySubscription(
    @CurrentUser('organizationId') orgId: string,
    @Body('plan') plan: string,
    @Body('razorpay_subscription_id') subscriptionId: string,
    @Body('razorpay_payment_id') paymentId: string,
    @Body('razorpay_signature') signature: string,
  ) {
    return this.billingService.verifySubscriptionPayment(orgId, plan, subscriptionId, paymentId, signature);
  }

  /** Demo mode: activate without real payment */
  @Roles(Role.ADMIN, Role.OWNER)
  @Post('activate-demo')
  activateDemo(
    @CurrentUser('organizationId') orgId: string,
    @Body('plan') plan: string,
  ) {
    return this.billingService.activatePlanDemo(orgId, plan);
  }

  @Roles(Role.ADMIN, Role.OWNER)
  @Delete('cancel')
  cancel(@CurrentUser('organizationId') orgId: string) {
    return this.billingService.cancelSubscription(orgId);
  }

  /** Razorpay webhook endpoint */
  @Public()
  @Post('webhook/razorpay')
  async webhook(
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
    @Headers('x-razorpay-signature') sig: string,
  ) {
    try {
      await this.billingService.handleWebhook(req.rawBody!, sig);
      res.json({ received: true });
    } catch (err: any) {
      res.status(400).send(`Webhook Error: ${err.message}`);
    }
  }
}
