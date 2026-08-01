import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class NutritionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPublishedDishes() {
    return this.prisma.dish.findMany({
      where: { isPublished: true },
      orderBy: [{ mealType: 'asc' }, { title: 'asc' }],
    });
  }
}
