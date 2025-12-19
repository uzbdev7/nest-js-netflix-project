import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from 'prisma/migrations/prisma.service';
import slugify from 'slugify';

const prisma = new PrismaService()

@Injectable()
export class CategoriesService {

  async create(payload: CreateCategoryDto) {

    const { name, description } = payload;

  const slug = slugify(name, { lower: true, strict: true }); 

    const result = await prisma.category.create({
      data: {
        name,
        slug,
        description
      }
    })
    return {
      success:true,
      message:"category qo'shildi",
      data: {result}
    }
  }


  async findAll() {
   const result =  await prisma.category.findMany()

   return {
    success:true,
    message:"Barcha kategoriyalar",
    data: result
   }
  }
  async update(id:string, dto:UpdateCategoryDto){
    console.log(id)
    console.log('DTO:', dto)
    const exists = await prisma.category.findUnique({
      where:{id: id}
    })
    if(!exists) throw new NotFoundException('Category_id topilmadi.') 

      const result = await prisma.category.update({
        where: {id: id},
        data: {
          ...dto
        }
      })

      return {
        success:true,
        message:"Ma'lumotlar yangilandi.",
        data:{result}
      }
  }

 async remove(id: string) {
    const exists = await prisma.category.findUnique({
      where:{id}
    })

    if(!exists) throw new NotFoundException('Category topilmadi.')
     await prisma.category.delete({
      where:{id}
    })

    return {
      success:true,
      message:"Category deleted"
    }
  }
}
