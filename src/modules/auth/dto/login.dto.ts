import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'dilshodbekmengilov0@gmail.com',
    description: 'Superadmin elektron pochtasi',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'parol123',
    description: 'Superadmin paroli',
    format: "password" 
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}