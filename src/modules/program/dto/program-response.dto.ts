import { ApiProperty } from '@nestjs/swagger';

class WorkoutExerciseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  durationSeconds!: number;

  @ApiProperty({ nullable: true })
  icon!: string | null;

  @ApiProperty({ nullable: true })
  videoUrl!: string | null;

  @ApiProperty()
  order!: number;
}

class WorkoutDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  weekNumber!: number;

  @ApiProperty()
  title!: string;

  @ApiProperty({ nullable: true })
  subtitle!: string | null;

  @ApiProperty()
  duration!: number;

  @ApiProperty({ type: [WorkoutExerciseDto] })
  exercises!: WorkoutExerciseDto[];
}

class ProgramDataDto {
  @ApiProperty({ example: 21 })
  totalDays!: number;

  @ApiProperty({ example: 1 })
  completedDays!: number;

  @ApiProperty({ example: 2 })
  currentDay!: number;

  @ApiProperty({ example: 19 })
  remainingDays!: number;

  @ApiProperty({ example: 45 })
  totalMinutesMoved!: number;

  @ApiProperty({ example: 10 })
  totalExercisesCompleted!: number;

  @ApiProperty({ example: 210 })
  totalExercisesTarget!: number;

  @ApiProperty({ type: WorkoutDto })
  workout!: WorkoutDto;
}

export class ProgramResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: ProgramDataDto })
  data!: ProgramDataDto;
}
