import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaModule } from 'prisma/migrations/prisma.module';
import { MailerModule } from './common/mailer/mailer.module';
import { ProfilesModule } from './modules/profiles/profiles.module';

@Module({
  imports: [AuthModule,PrismaModule,MailerModule, ProfilesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
