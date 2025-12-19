import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/migrations/prisma.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import slugify from 'slugify';
import { VideoQuality } from '@prisma/client';

@Injectable()
export class MoviesService {
  constructor(private readonly prisma: PrismaService) {}

  // Movie
  async create(
    dto: CreateMovieDto,
    posterFile: Express.Multer.File,
    createdBy: string,
  ) {
    const {
      title,
      description,
      release_year,
      duration_minutes,
      subscription_type,
      category_ids,
    } = dto;

    if (!posterFile)
      throw new BadRequestException('Poster rasmi yuklanishi shart');

    const slug = slugify(title, { lower: true, strict: true });
    if (!slug)
      throw new BadRequestException("Movie nomidan slug yaratib bo'lmadi");

    const posterUrl = `/uploads/posters/${posterFile.filename}`;

    try {
      const movie = await this.prisma.movie.create({
        data: {
          title,
          slug,
          description,
          release_year,
          duration_minutes,
          poster_url: `http://localhost:3000${posterUrl}`,
          rating: 4.0,
          subscription_type,
          view_count: 0,
          created_by: createdBy,
        },
      });

      if (category_ids) {
        const ids = Array.isArray(category_ids) ? category_ids : [category_ids];
        const movieCategoryData = ids.map((category_id) => ({
          movie_id: movie.id,
          category_id,
        }));
        await this.prisma.movieCategory.createMany({
          data: movieCategoryData,
          skipDuplicates: true,
        });
      }

      const movieWithCategories = await this.prisma.movie.findUnique({
        where: { id: movie.id },
        include: { movie_categories: { include: { category: true } } },
      });

      const categories = movieWithCategories?.movie_categories.map(
        (mc) => mc.category,
      );

      return {
        success: true,
        message: 'Movie muvaffaqiyatli yaratildi',
        data: { ...movie, categories },
      };
    } catch (error) {
      throw new BadRequestException(
        error.message || 'Movie yaratishda xatolik',
      );
    }
  }

  async update(movieId: string, dto: Partial<CreateMovieDto>) {
    const movie = await this.prisma.movie.findUnique({
      where: { id: movieId },
    });
    if (!movie) throw new NotFoundException('Bunday movie topilmadi');

    const { title, description, subscription_type, category_ids, updated_at } =
      dto;
    const data: any = {};
    if (title) {
      data.title = title;
      data.slug = slugify(title, { lower: true, strict: true });
    }
    if (description) data.description = description;
    if (subscription_type) data.subscription_type = subscription_type;

    try {
      const updatedMovie = await this.prisma.movie.update({
        where: { id: movieId },
        data,
      });

      if (category_ids) {
        await this.prisma.movieCategory.deleteMany({
          where: { movie_id: movieId },
        });
        const ids = Array.isArray(category_ids) ? category_ids : [category_ids];
        const movieCategoryData = ids.map((category_id) => ({
          movie_id: movieId,
          category_id,
        }));
        await this.prisma.movieCategory.createMany({
          data: movieCategoryData,
          skipDuplicates: true,
        });
      }

      return {
        success: true,
        message: 'Kino muvaffaqiyatli yangilandi',
        data: {
          id: updatedMovie.id,
          title: updatedMovie.title,
          updated_at: updatedMovie.updatedAt,
        },
      };
    } catch (error) {
      throw new BadRequestException(
        error.message || 'Movie yangilashda xatolik',
      );
    }
  }


  async remove(movieId: string) {
    const movie = await this.prisma.movie.findUnique({
      where: { id: movieId },
    });
    if (!movie) throw new NotFoundException('Bunday movie topilmadi');

    try {
      await this.prisma.movieCategory.deleteMany({
        where: { movie_id: movieId },
      });
      await this.prisma.movie.delete({ where: { id: movieId } });

      return {
        success: true,
        message: "Kino muvaffaqiyatli o'chirildi",
      };
    } catch (error) {
      throw new BadRequestException(
        error.message || "Movie o'chirishda xatolik",
      );
    }
  }

  // Movie
  async uploadVideoFile(
    movieId: string,
    videoFile: Express.Multer.File,
    dto: { quality: string; language?: string },
  ) {
    const movie = await this.prisma.movie.findUnique({
      where: { id: movieId },
    });
    if (!movie) throw new NotFoundException('Bunday movie topilmadi');
    if (!videoFile)
      throw new BadRequestException('Video fayl yuklanishi shart');

    const qualityMap: Record<string, VideoQuality> = {
      '240p': VideoQuality.P240,
      '360p': VideoQuality.P360,
      '480p': VideoQuality.P480,
      '720p': VideoQuality.P720,
      '1080p': VideoQuality.P1080,
      '4K': VideoQuality.K4,
    };

    const prismaQuality = qualityMap[dto.quality];
    if (!prismaQuality)
      throw new BadRequestException('Notogri quality qiymati kiritildi');

    const videoUrl = `/uploads/videos/${videoFile.filename}`;

    try {
      const movieFile = await this.prisma.movieFile.create({
        data: {
          movie_id: movieId,
          quality: prismaQuality,
          language: dto.language || 'uz',
          file_url: `http://localhost:3000${videoUrl}`,
        },
      });

      const size_mb = Math.round(videoFile.size / (1024 * 1024));

      return {
        success: true,
        message: 'Kino fayli muvaffaqiyatli yuklandi',
        data: {
          id: movieFile.id,
          movie_id: movieFile.movie_id,
          quality: movieFile.quality,
          language: movieFile.language,
          size_mb,
          file_url: `http://localhost:3000${videoUrl}`,
        },
      };
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException(
          'Bu sifat va tilda video allaqachon yuklangan',
        );
      }
      throw new InternalServerErrorException(
        error.message || 'Video yuklashda xatolik',
      );
    }
  }

  // Barcha kinolarni olish
  async getAll(query: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    subscription_type?: string;
  }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.subscription_type) {
      where.subscription_type = query.subscription_type;
    }

    if (query.search) {
      where.title = { contains: query.search, mode: 'insensitive' };
    }

    if (query.category) {
      where.movie_categories = {
        some: {
          category: { name: { equals: query.category, mode: 'insensitive' } },
        },
      };
    }

    const total = await this.prisma.movie.count({ where });

    const result = await this.prisma.movie.findMany({
      where,
      skip,
      take: limit,
      include: { movie_categories: { include: { category: true } } },
      orderBy: { release_year: 'desc' },
    });

    const data = result.map((movie) => ({
      ...movie,
      categories: movie.movie_categories.map((mc) => mc.category),
    }));

    const pages = Math.ceil(total / limit);

    return {
      success: true,
      message: "Barcha kinolar ro'yhati",
      data: {
        movies: data,
        pagination: { total, page, limit, pages },
      },
    };
  }
}
