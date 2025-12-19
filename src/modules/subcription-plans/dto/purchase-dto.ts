// dto/purchase-subscription.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsBoolean, IsString, IsObject, IsEnum } from 'class-validator';

enum PaymentMethod {
  card='card',
  paypal='paypal',
  bank_transfer='bank_transfer',
  crypto='crypto'
}

export class PurchaseSubscriptionDto {

  @ApiProperty()
  @IsUUID()
  plan_id: string;

  @ApiProperty({ example: 'card' })
  @IsEnum(PaymentMethod)
  payment_method: PaymentMethod;

  @ApiProperty()
  @IsBoolean()
  auto_renew: boolean;

  @ApiProperty({
    example: {
      card_number: '4242XXXXXXXX4242',
      expiry: '04/26',
      card_holder: 'ALI HOSHIMOV',
    },
  })
  @IsObject()
  payment_details: Record<string, any>;
}
