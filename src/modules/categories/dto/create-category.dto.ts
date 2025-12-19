import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ description: 'Category nomi', example: 'Drama' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Slug (agar avtomatik hosil qilinsa, optional)', example: 'drama' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({ description: 'Category tavsifi', example: 'Drama janridagi filmlar' })
  @IsString()
  @IsNotEmpty()
  description: string;
}
