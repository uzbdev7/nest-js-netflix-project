import { IsString, IsIn, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UploadMovieFileDto {
  @ApiProperty({
    description: 'Video sifati (dropdown dan tanlanadi)',
    enum: ['240p', '360p', '480p', '720p', '1080p', '4K'],
    default: '720p',
    example: '720p',
  })
  @IsIn(['240p', '360p', '480p', '720p', '1080p', '4K'])
  quality: '240p' | '360p' | '480p' | '720p' | '1080p' | '4K';

  @ApiProperty({
    description: 'Video tili',
    example: 'uz',
    default: 'uz',
    required: false,
  })
  @IsString()
  @IsOptional()
  language?: string;
}