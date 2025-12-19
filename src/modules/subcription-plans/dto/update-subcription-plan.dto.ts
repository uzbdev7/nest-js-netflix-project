import { PartialType } from '@nestjs/swagger';
import { CreateSubscriptionPlanDto } from './create-subcription-plan.dto';

export class UpdateSubcriptionPlanDto extends PartialType(CreateSubscriptionPlanDto) {}
