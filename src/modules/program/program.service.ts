import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { ProgramResponseDto } from './dto/program-response.dto';
import { ProgramRepository } from './program.repository';

const TOTAL_DAYS = 21;
const DAYS_PER_WEEK = 7;

@Injectable()
export class ProgramService {
  constructor(private readonly programRepository: ProgramRepository) {}

  async getProgram(currentUser: AuthenticatedRequestUser): Promise<ProgramResponseDto> {
    const [workouts, completedDays] = await Promise.all([
      this.programRepository.findAllWorkoutsWithExercises(),
      this.programRepository.countCompletedDaysByUser(currentUser.userId),
    ]);

    return this.buildResponse(workouts, completedDays);
  }

  async completeCurrentDay(currentUser: AuthenticatedRequestUser): Promise<ProgramResponseDto> {
    const completedDays = await this.programRepository.countCompletedDaysByUser(currentUser.userId);
    const currentDay = Math.min(completedDays + 1, TOTAL_DAYS);

    if (completedDays >= TOTAL_DAYS) {
      throw new ConflictException('Você já concluiu o programa de 21 dias.');
    }

    try {
      await this.programRepository.createDayCompletion(currentUser.userId, currentDay);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('O treino de hoje já foi concluído.');
      }
      throw error;
    }

    const workouts = await this.programRepository.findAllWorkoutsWithExercises();
    return this.buildResponse(workouts, completedDays + 1);
  }

  private buildResponse(
    workouts: Prisma.WorkoutGetPayload<{ include: { exercises: true } }>[],
    completedDays: number,
  ): ProgramResponseDto {
    const currentDay = Math.min(completedDays + 1, TOTAL_DAYS);
    const currentWeek = Math.ceil(currentDay / DAYS_PER_WEEK);
    const workout = workouts.find((item) => item.weekNumber === currentWeek);

    if (!workout) {
      throw new NotFoundException('Nenhum treino disponível para a semana atual.');
    }

    let totalMinutesMoved = 0;
    let totalExercisesCompleted = 0;
    for (let day = 1; day <= completedDays; day += 1) {
      const week = Math.ceil(day / DAYS_PER_WEEK);
      const dayWorkout = workouts.find((item) => item.weekNumber === week);
      totalMinutesMoved += dayWorkout?.duration ?? 0;
      totalExercisesCompleted += dayWorkout?.exercises.length ?? 0;
    }

    let totalExercisesTarget = 0;
    for (let day = 1; day <= TOTAL_DAYS; day += 1) {
      const week = Math.ceil(day / DAYS_PER_WEEK);
      totalExercisesTarget += workouts.find((item) => item.weekNumber === week)?.exercises.length ?? 0;
    }

    return {
      success: true,
      data: {
        totalDays: TOTAL_DAYS,
        completedDays,
        currentDay,
        remainingDays: TOTAL_DAYS - completedDays,
        totalMinutesMoved,
        totalExercisesCompleted,
        totalExercisesTarget,
        workout: {
          id: workout.id,
          weekNumber: workout.weekNumber,
          title: workout.title,
          subtitle: workout.subtitle,
          duration: workout.duration,
          exercises: workout.exercises.map((exercise) => ({
            id: exercise.id,
            title: exercise.title,
            durationSeconds: exercise.durationSeconds,
            icon: exercise.icon,
            videoUrl: exercise.videoUrl,
            order: exercise.order,
          })),
        },
      },
    };
  }
}
