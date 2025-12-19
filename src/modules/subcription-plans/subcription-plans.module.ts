import { Module } from '@nestjs/common';
import { SubcriptionPlansService } from './subcription-plans.service';
import { SubcriptionPlansController } from './subcription-plans.controller';

@Module({
  controllers: [SubcriptionPlansController],
  providers: [SubcriptionPlansService],
})
export class SubcriptionPlansModule {}
