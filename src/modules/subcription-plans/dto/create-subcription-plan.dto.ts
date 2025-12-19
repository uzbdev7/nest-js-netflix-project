import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsInt, IsBoolean, IsOptional, IsObject } from 'class-validator';

export class CreateSubscriptionPlanDto {

  @ApiProperty({
    example: 'Premium',
    description: 'Subscription plan nomi',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 12.99,
    description: 'Plan narxi',
  })
  @IsNumber()
  price: number;

  @ApiProperty({
    example: 30,
    description: 'Necha kun amal qiladi',
  })
  @IsInt()
  duration_days: number;

  @ApiProperty({
    example: {
      max_profiles: 5,
      video_quality: '4K',
      offline_download: true,
      ads: false,
    },
    description: 'Plan imkoniyatlari (features)',
  })
  @IsObject()
  features: Record<string, any>;

  @ApiProperty({
    example: true,
    description: 'Plan aktiv yoki yo‘qligi',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

