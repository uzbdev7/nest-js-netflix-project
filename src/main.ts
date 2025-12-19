import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
      validateCustomDecorators: true,
    }),
  );

  app.setGlobalPrefix('api');

  const uploadsPath = join(__dirname, '..', 'uploads');
  const postersPath = join(uploadsPath, 'posters');
  const videosPath = join(uploadsPath, 'videos');

  if (!existsSync(uploadsPath)) {
    mkdirSync(uploadsPath, { recursive: true });
  }
  if (!existsSync(postersPath)) {
    mkdirSync(postersPath, { recursive: true });
  }
  if (!existsSync(videosPath)) {
    mkdirSync(videosPath, { recursive: true });
  }

  // Statik fayllar uchun
  const fileUrl=join(process.cwd(),'uploads')
  app.useStaticAssets(fileUrl,{
    prefix: '/uploads/',
  });

  app.useStaticAssets(postersPath, { prefix: '/uploads/posters/' });
  app.useStaticAssets(videosPath, { prefix: '/uploads/videos/' });

  // Swagger 
  const config = new DocumentBuilder()
    .setTitle('Netflix Clone API')
    .setDescription("Netflix-ga o'xshash loyiha uchun API")
    .setVersion('1.0')
    .addCookieAuth('auth_token')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`Ilova ishga tushdi: http://localhost:${port}`);
  console.log(`API endpointlar: http://localhost:${port}/api`);
  console.log(`Swagger UI: http://localhost:${port}/swagger`);
}

bootstrap();
