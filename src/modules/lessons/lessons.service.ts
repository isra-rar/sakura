import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { CompleteLessonResponseDto, LessonDetailsResponseDto } from './dto/lesson-response.dto';
import { LessonsRepository } from './lessons.repository';

@Injectable()
export class LessonsService {
  constructor(private readonly lessonsRepository: LessonsRepository) {}

  async getLessonById(
    lessonId: string,
    currentUser: AuthenticatedRequestUser,
  ): Promise<LessonDetailsResponseDto> {
    const lesson = await this.lessonsRepository.findPublishedLessonById(lessonId);
    if (!lesson) {
      throw new NotFoundException('Aula não encontrada.');
    }

    const progress = await this.lessonsRepository.findProgressByUserAndLesson(currentUser.userId, lessonId);

    return {
      success: true,
      data: {
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        videoUrl: lesson.videoUrl,
        thumbnail: lesson.thumbnail,
        duration: lesson.duration,
        order: lesson.order,
        moduleId: lesson.module.id,
        moduleTitle: lesson.module.title,
        completed: progress?.completed ?? false,
      },
    };
  }

  async completeLesson(
    lessonId: string,
    currentUser: AuthenticatedRequestUser,
  ): Promise<CompleteLessonResponseDto> {
    const lesson = await this.lessonsRepository.findPublishedLessonById(lessonId);
    if (!lesson) {
      throw new NotFoundException('Aula não encontrada.');
    }

    await this.lessonsRepository.markLessonAsCompleted(currentUser.userId, lessonId);

    const [completedLessons, totalLessons] = await Promise.all([
      this.lessonsRepository.countCompletedLessonsByUser(currentUser.userId),
      this.lessonsRepository.countPublishedLessons(),
    ]);

    const progressPercent = this.calculateProgressPercent(completedLessons, totalLessons);

    return {
      success: true,
      data: {
        completedLessons,
        totalLessons,
        progressPercent,
      },
    };
  }

  private calculateProgressPercent(completedLessons: number, totalLessons: number): number {
    if (totalLessons <= 0) {
      return 0;
    }

    return Math.floor((completedLessons / totalLessons) * 100);
  }
}
