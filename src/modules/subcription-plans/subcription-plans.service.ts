import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSubscriptionPlanDto } from './dto/create-subcription-plan.dto';
import { UpdateSubcriptionPlanDto } from './dto/update-subcription-plan.dto';
import { PrismaClient } from '@prisma/client';
import { PurchaseSubscriptionDto } from './dto/purchase-dto';
import { PrismaService } from 'prisma/migrations/prisma.service';

const prisma = new PrismaClient()

@Injectable()
export class SubcriptionPlansService {
  constructor(private readonly prisma: PrismaService){}

  async create(payload: CreateSubscriptionPlanDto) {
    try {
      
      const result = await prisma.subscriptioPnPlan.create({
        data: payload
      })
      return {
        success:true,
        message:"Obuna muvafaqqiyatli yaratildi",
        data:result
      }

    } catch (error) {
     throw new BadRequestException(error.message || 'Obuna yaratilmadi.');
    }
  }

  async getAll() {
    try {
      const result = await prisma.subscriptioPnPlan.findMany()

      return {
        success:true,
        message:"Barcha obuna ro'yhati",
        data:result
      }
      
    } catch (error) {
      throw new BadRequestException(error.message || 'Obunani olishda muammo bor')
    }
  }

async purchase(userId: string, payload: PurchaseSubscriptionDto) {

  const plan = await this.prisma.subscriptioPnPlan.findUnique({
    where: { id: payload.plan_id },
  });

  if (!plan || !plan.is_active) {
    throw new NotFoundException('Subscription plan topilmadi');
  }

  const startDate = new Date();
  const endDate = new Date(
    startDate.getTime() + plan.duration_days * 24 * 60 * 60 * 1000,
  );

  const result = await this.prisma.$transaction(async (tx) => {
  
    const subscription = await tx.userSubscription.create({
      data: {
        user_id: userId,
        plan_id: plan.id,
        start_date: startDate,
        end_date: endDate,
        status: 'active',
        auto_renew: payload.auto_renew,
      },
      include: {
        plan: true,
      },
    });

    const payment = await tx.payment.create({
      data: {
        user_subscription_id: subscription.id,
        amount: plan.price,
        payment_method: payload.payment_method,
        payment_details:payload.payment_details,
        status: 'completed',
        external_transaction_id: 'txn_' + Date.now(),
      },
    });

    return { subscription, payment };
  });

  return {
    success: true,
    message: 'Obuna muvaffaqiyatli sotib olindi',
    data: {
      subscription: {
        id: result.subscription.id,
        plan: {
          id: result.subscription.plan.id,
          name: result.subscription.plan.name,
        },
        start_date: result.subscription.start_date,
        end_date: result.subscription.end_date,
        status: result.subscription.status,
        auto_renew: result.subscription.auto_renew,
      },
      payment: {
        id: result.payment.id,
        amount: result.payment.amount,
        status: result.payment.status,
        external_transaction_id: result.payment.external_transaction_id,
        payment_method: result.payment.payment_method,
      },
    },
  };
}


  update(id: number, updateSubcriptionPlanDto: UpdateSubcriptionPlanDto) {
    return `This action updates a #${id} subcriptionPlan`;
  }

  remove(id: number) {
    return `This action removes a #${id} subcriptionPlan`;
  }
}
