import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import {
  CompleteLessonResponseDto,
  LessonDetailsResponseDto,
  ListModulesResponseDto,
} from './dto/lesson-response.dto';
import { LessonsRepository } from './lessons.repository';

@Injectable()
export class LessonsService {
  constructor(private readonly lessonsRepository: LessonsRepository) {}

  async listModules(currentUser: AuthenticatedRequestUser): Promise<ListModulesResponseDto> {
    const [modules, completedLessonIds, completedProgress, totalLessons] = await Promise.all([
      this.lessonsRepository.findPublishedModulesWithLessons(),
      this.lessonsRepository.findCompletedLessonIdsByUser(currentUser.userId),
      this.lessonsRepository.findCompletedProgressWithLessonDurationByUser(currentUser.userId),
      this.lessonsRepository.countPublishedLessons(),
    ]);

    const completedSet = new Set(completedLessonIds);
    const totalMinutes = completedProgress.reduce(
      (sum, progress) => sum + (progress.lesson.duration ?? 0),
      0,
    );
    const distinctDays = new Set(
      completedProgress
        .filter((progress) => progress.completedAt)
        .map((progress) => progress.completedAt!.toISOString().slice(0, 10)),
    );

    return {
      success: true,
      summary: {
        completedLessons: completedLessonIds.length,
        totalLessons,
        progressPercent: this.calculateProgressPercent(completedLessonIds.length, totalLessons),
        totalMinutes,
        activeDays: distinctDays.size,
      },
      data: modules.map((module) => ({
        id: module.id,
        title: module.title,
        description: module.description,
        type: module.type,
        order: module.order,
        lessons: module.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          description: lesson.description,
          videoUrl: lesson.videoUrl,
          thumbnail: lesson.thumbnail,
          icon: lesson.icon,
          focusArea: lesson.focusArea,
          duration: lesson.duration,
          order: lesson.order,
          moduleId: module.id,
          moduleTitle: module.title,
          completed: completedSet.has(lesson.id),
        })),
      })),
    };
  }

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
