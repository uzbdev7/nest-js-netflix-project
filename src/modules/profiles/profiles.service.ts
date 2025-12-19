import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'prisma/migrations/prisma.service';

const prisma = new PrismaClient();

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService){}
  
  async getAll() {
    const result = await prisma.profile.findMany();
    return {
      success: true,
      message: "Barcha userlarni ma'lumotlari",
      data: result,
    };
  }

  async getMyProfile(userId: string) {
    console.log(userId);

    const profile = await prisma.profile.findUnique({
      where: { user_id: userId },
    });

    if (!profile) {
      throw new NotFoundException('Profil topilmadi');
    }

    return {
      success: true,
      data: {
        user_id: profile.user_id,
        full_name: profile.full_name,
        phone: profile.phone,
        country: profile.country,
        created_at: profile.created_at,
      },
    };
  }

  async updateMyProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const updatedProfile = await prisma.profile.update({
      where: { user_id: userId },
      data: {
        ...updateProfileDto,
      },
    });

    return {
      success: true,
      message: 'Profil muvaffaqiyatli yangilandi',
      data: {
        user_id: updatedProfile.user_id,
        full_name: updatedProfile.full_name,
        phone: updatedProfile.phone,
        country: updatedProfile.country,
        created_at: updatedProfile.created_at,
      },
    };
  }
}
