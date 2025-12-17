import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/role.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';

@ApiTags('Profile')
@ApiCookieAuth('auth_token')
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get('all')
  @UseGuards(RolesGuard)
  @Roles('admin', 'superadmin')
  async getAllProfiles() {
    return this.profilesService.getAll();
  }

  @Get('me')
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: "Foydalanuvchi o'z profilini ko'rish" })
  @ApiResponse({
    status: 200,
    description: 'Foydalanuvchi profili',
    schema: {
      example: {
        success: true,
        data: {},
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Token yoq yoki notogri' })
  async getMyProfile(@GetUser() user: any) {
    const userId = user.sub || user.id;

    return this.profilesService.getMyProfile(userId);
  }

  @Patch('me')
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: "O'z profil ma'lumotlarini yangilash" })
  @ApiBody({
    type: UpdateProfileDto,
    description: 'Yangilanadigan maydonlar',
  })
  @ApiResponse({
    status: 200,
    description: 'Profil muvaffaqiyatli yangilandi',
  })
  @ApiUnauthorizedResponse({ description: "Token yo'q yoki noto'g'ri" })
  async updateMyProfile(
    @GetUser() user: any,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const userId = user.sub || user.id;
    return this.profilesService.updateMyProfile(userId, updateProfileDto);
  }
}
