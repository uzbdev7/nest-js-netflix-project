import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { SubcriptionPlansService } from './subcription-plans.service';
import { CreateSubscriptionPlanDto } from './dto/create-subcription-plan.dto';
import { UpdateSubcriptionPlanDto } from './dto/update-subcription-plan.dto';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from 'src/auth/role.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { PurchaseSubscriptionDto } from './dto/purchase-dto';


@ApiTags('Subscription Plan')
@ApiCookieAuth('auth_token')
@Controller('subcription')
export class SubcriptionPlansController {
  constructor(private readonly subcriptionPlansService: SubcriptionPlansService) {}

  @Post('create')
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: "Only SuperAdmin" })
  @Roles('superadmin')
  create(@Body() CreateSubscriptionPlanDto: CreateSubscriptionPlanDto) {
    return this.subcriptionPlansService.create(CreateSubscriptionPlanDto);
  }

  @Get('plan')
  @UseGuards(RolesGuard)
  @ApiOperation({summary:"Barcha obunalar ro'yhati"})
  @Roles('user','superadmin','admin')
  findAll() {
    return this.subcriptionPlansService.getAll();
  }

  @Post('purchase')
  @UseGuards(RolesGuard)
  @Roles('user')
  @ApiOperation({summary:"Obunani sotib olish"})
  async purchase(
    @Req() req: any,
    @Body() dto: PurchaseSubscriptionDto,
  ) {

    const userId = req.user.id;

    return this.subcriptionPlansService.purchase(userId, dto);
  }
  
}

