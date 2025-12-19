import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from 'src/auth/role.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@ApiTags('Categories')
@ApiCookieAuth('auth_token')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @ApiOperation({summary:'ADMIN | SUPERADMIN'})
  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin','superadmin')
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  @UseGuards(RolesGuard)
  @Roles('admin','user','superadmin')
  @Get('all')
  findAll() {
    return this.categoriesService.findAll();
  }

  @UseGuards(RolesGuard)
  @Roles('admin','superadmin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id);
  }
  
}
