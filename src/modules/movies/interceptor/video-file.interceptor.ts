import { FileInterceptor } from '@nestjs/platform-express';
import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';

export const VideoFileInterceptor = FileInterceptor('file', {
  storage: diskStorage({
    destination: './uploads/videos',
    filename: (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, `video-${unique}${extname(file.originalname)}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    if (!file.originalname.match(/\.(mp4|mkv|avi|mov|webm)$/i)) {
      return cb(new BadRequestException('Faqat video fayllar ruxsat etiladi!'), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 30 * 1024 * 1024 * 1024 },
});