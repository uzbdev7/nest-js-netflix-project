import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Put } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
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

  @ApiOperation({summary:'ADMIN | SUPERADMIN | USER'})
  @UseGuards(RolesGuard)
  @Roles('admin','user','superadmin')
  @Get('all')
  findAll() {
    return this.categoriesService.findAll();
  }

  @Put(':category_id')
  @UseGuards(RolesGuard)
  @Roles('admin','superadmin')
  @ApiOperation({summary:'ADMIN | SUPERADMIN'})
  @ApiParam({ name: 'category_id', type: 'string', description: 'Category ID (UUID)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string'}
      },
      required: ['name','description'],
    },
  })
  updateOne(
    @Param('category_id') category_id: string,
    @Body() dto: Partial<UpdateCategoryDto>){
      return this.categoriesService.update(category_id, dto)
  }

  @ApiOperation({summary:'ADMIN | SUPERADMIN'})
  @UseGuards(RolesGuard)
  @Roles('admin','superadmin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id);
  }
  
}
