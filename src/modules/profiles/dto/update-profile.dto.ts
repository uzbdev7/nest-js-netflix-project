// src/modules/profiles/dto/update-profile.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateProfileDto {
  @ApiProperty({
    description: 'Toliq ism-familiya',
    example: 'Aliyev Vali',
    required: false,
  })
  @IsOptional()
  @IsString()
  full_name?: string;

  @ApiProperty({
    description: 'Telefon raqami',
    example: '+998901234567',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Davlat',
    example: 'Uzbekistan',
    required: false,
  })
  @IsOptional()
  @IsString()
  country?: string;

}