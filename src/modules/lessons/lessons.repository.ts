import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class LessonsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPublishedLessonById(lessonId: string) {
    return this.prisma.lesson.findFirst({
      where: {
        id: lessonId,
        isPublished: true,
        deletedAt: null,
        module: {
          isPublished: true,
          deletedAt: null,
        },
      },
      include: {
        module: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findProgressByUserAndLesson(userId: string, lessonId: string) {
    return this.prisma.progress.findUnique({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
    });
  }

  async markLessonAsCompleted(userId: string, lessonId: string): Promise<void> {
    await this.prisma.progress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: {
        completed: true,
        completedAt: new Date(),
      },
      create: {
        userId,
        lessonId,
        completed: true,
        completedAt: new Date(),
      },
    });
  }

  async countPublishedLessons(): Promise<number> {
    return this.prisma.lesson.count({
      where: {
        isPublished: true,
        deletedAt: null,
        module: {
          isPublished: true,
          deletedAt: null,
        },
      },
    });
  }

  async countCompletedLessonsByUser(userId: string): Promise<number> {
    return this.prisma.progress.count({
      where: {
        userId,
        completed: true,
        lesson: {
          isPublished: true,
          deletedAt: null,
          module: {
            isPublished: true,
            deletedAt: null,
          },
        },
      },
    });
  }
}
