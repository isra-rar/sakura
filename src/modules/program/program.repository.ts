import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ProgramRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAllWorkoutsWithExercises() {
    return this.prisma.workout.findMany({
      where: { isPublished: true },
      orderBy: { weekNumber: 'asc' },
      include: {
        exercises: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async countCompletedDaysByUser(userId: string): Promise<number> {
    return this.prisma.workoutDayProgress.count({
      where: { userId },
    });
  }

  async createDayCompletion(userId: string, day: number): Promise<void> {
    await this.prisma.workoutDayProgress.create({
      data: { userId, day },
    });
  }
}
