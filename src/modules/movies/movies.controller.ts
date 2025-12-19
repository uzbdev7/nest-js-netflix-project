import {
  Controller,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  Param,
  Get,
  Put,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateMovieDto } from './dto/create-movie.dto';
import { MoviesService } from './movies.service';
import { GetUser } from '../../auth/decorators/get-user.decorator';
import type { User } from '@prisma/client';
import { RolesGuard } from 'src/auth/role.guard';
import { PosterFileInterceptor } from './interceptor/poster-file.interceptor';
import { VideoFileInterceptor } from './interceptor/video-file.interceptor';
import { Roles } from 'src/auth/decorators/roles.decorator';

@ApiTags('Movies')
@Controller('admin/movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  // CREATE Movie 
  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin','superadmin')
  @UseInterceptors(PosterFileInterceptor)
  @ApiOperation({ summary: 'Yangi movie yaratish --> ADMIN || SUPERADMIN' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', example: 'Uzuklar Hukumdori' },
        description: { type: 'string', example: 'Hobbitlar saltanati' },
        release_year: { type: 'number', example: 2010 },
        duration_minutes: { type: 'number', example: 360 },
        subscription_type: { type: 'string', enum: ['free', 'premium'], nullable: true, example: 'premium' },
        poster: { type: 'string', format: 'binary', description: 'Movie poster rasmi (JPG, PNG, WEBP)' },
        category_ids: { type: 'array', items: { type: 'string' }, description: 'Category id larini array sifatida yuborish mumkin', example: ['id1','id2'] },
      },
      required: ['title','description','release_year','duration_minutes','poster'],
    },
  })
  async create(
    @Body() dto: CreateMovieDto,
    @UploadedFile() poster: Express.Multer.File,
    @GetUser() user: User,
  ) {
    return this.moviesService.create(dto, poster, user.id);
  }

  // UPLOAD Video File
  @Post(':movie_id/files')
  @UseGuards(RolesGuard)
  @Roles('admin','superadmin')
  @UseInterceptors(VideoFileInterceptor)
  @ApiOperation({ summary: 'Movie uchun video yuklash --> ADMIN || SUPERADMIN' })
  @ApiParam({ name: 'movie_id', type: 'string', description: 'Movie ID (UUID)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary', description: 'Video fayl (mp4, mkv, avi, mov, webm)' },
        quality: { type: 'string', enum: ['240p','360p','480p','720p','1080p','4K'], default: '720p' },
        language: { type: 'string', example: 'uz', default: 'uz' },
      },
      required: ['file','quality'],
    },
  })
  async uploadVideoFile(
    @Param('movie_id') movieId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('quality') quality: string,
    @Body('language') language?: string,
  ) {
    return this.moviesService.uploadVideoFile(movieId, file, { quality, language });
  }

   @ApiQuery({ name: 'page', required: false, type: Number, description: 'Sahifa raqami (default 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Sahifadagi elementlar soni (default 20)' })
  @ApiQuery({ name: 'category', required: false, type: String, description: 'Category nomi bo‘yicha filter' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Movie title bo‘yicha qidiruv' })
  @ApiQuery({ name: 'subscription_type', required: false, type: String, description: 'Subscription type: free yoki premium' })
  @Get('all')
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'ADMIN || SUPERADMIN || USER' })
  @Roles('admin','user','superadmin')
  async getAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('subscription_type') subscription_type?: string,
  ) {
     const pageNumber = page ? Number(page) : 1;
    const limitNumber = limit ? Number(limit) : 20;

    return this.moviesService.getAll({
        page: pageNumber,
        limit: limitNumber,
        category,
        search,
        subscription_type,
      });
  }

// UPDATE Movie
@Put(':movie_id')
@UseGuards(RolesGuard)
@Roles('admin','superadmin')
@ApiOperation({ summary: 'ADMIN || SUPERADMIN' })
@ApiParam({ name: 'movie_id', type: 'string', description: 'Yangilanishi kerak bo\'lgan movie ID' })
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      title: { type: 'string', example: 'Yangilangan Sarlavha' },
      description: { type: 'string', example: 'Yangilangan ta\'rif' },
      release_year: { type: 'number', example: 2025 },
      duration_minutes: { type: 'number', example: 150 },
      subscription_type: { type: 'string', enum: ['free', 'premium'], example: 'premium' },
      category_ids: { type: 'array', items: { type: 'string' }, example: ['id1','id2'] },
    },
    required: [],
  },
})
async update(
  @Param('movie_id') movieId: string,
  @Body() dto: Partial<CreateMovieDto>,
) {
  return this.moviesService.update(movieId, dto);
}

  // DELETE Movie
  @Delete(':movie_id')
  @UseGuards(RolesGuard)
  @Roles('admin','superadmin')
  @ApiOperation({ summary: 'ADMIN || SUPERADMIN' })
  @ApiParam({ name: 'movie_id', type: 'string', description: 'O\'chirilishi kerak bo\'lgan movie ID' })
  async remove(@Param('movie_id') movieId: string) {
    return this.moviesService.remove(movieId);
  }
}
