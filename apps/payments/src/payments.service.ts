import { NOTIFICATIONS_SERVICE } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';
import { Stripe } from 'stripe';
import { CreateChargeDto } from '../../../libs/common/src/dtos/create-charge.dto';
import { PaymentsEnvKeys } from './payments-env-keys.enum';
import { PaymentsCreateChargeDto } from './dtos/payments-create-charge.dto';

@Injectable()
export class PaymentsService {
  private readonly stripe: Stripe;
  constructor(
    private readonly configService: ConfigService,
    @Inject(NOTIFICATIONS_SERVICE)
    private readonly notificationsService: ClientProxy,
  ) {
    this.stripe = new Stripe(
      this.configService.get<string>(PaymentsEnvKeys.STRIPE_SECRET_KEY)!,
      {
        apiVersion: '2025-09-30.clover',
      },
    );
  }

  async createCharge({ card, amount, email }: PaymentsCreateChargeDto) {
    const paymentMethod = await this.stripe.paymentMethods.create({
      type: 'card',
      card,
    });
    const paymentIntent = await this.stripe.paymentIntents.create({
      // payment_method: paymentMethod.id,
      amount: amount * 100,
      confirm: true,
      // payment_method_types: ['card'],
      payment_method: 'pm_card_visa',
      currency: 'usd',
    });

    this.notificationsService.emit('notify_email', {
      email,
      text: `Your payment of $${amount} has completed successfully!!!`,
    });

    return paymentIntent;
  }
}
