// dto/create-movie.dto.ts
import { IsString, IsInt, IsOptional, IsEnum, IsArray, IsNotEmpty, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateMovieDto {
  @ApiProperty({ description: 'Movie nomi' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Tavsif' })
  @IsString()
  description: string;

  @ApiProperty({ type: Number, description: 'Chiqqan yili' })
  @IsInt()
  release_year: number;

  @ApiProperty({ type: Number, description: 'Davomiyligi' })
  @IsInt()
  duration_minutes: number;

  @ApiProperty({ enum: ['free', 'premium'], default: 'free' })
  @IsEnum(['free', 'premium'])
  @IsOptional()
  subscription_type?: 'free' | 'premium';

  @ApiPropertyOptional({
  type: [String],
  description: 'Category id larini array sifatida yuborish mumkin',
  })
  @IsArray()
  @IsNotEmpty()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  category_ids?: string[];

 @ApiPropertyOptional({ type: String, format: 'date-time', description: 'Oxirgi yangilanish vaqti' })
  @IsDateString()
  @IsOptional()
  updated_at?: string;

}