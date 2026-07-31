import { ApiProperty } from '@nestjs/swagger';
import { ModuleType } from '@prisma/client';

class LessonSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ nullable: true })
  videoUrl!: string | null;

  @ApiProperty({ nullable: true })
  thumbnail!: string | null;

  @ApiProperty({ nullable: true })
  icon!: string | null;

  @ApiProperty({ nullable: true })
  focusArea!: string | null;

  @ApiProperty({ nullable: true })
  duration!: number | null;

  @ApiProperty()
  order!: number;

  @ApiProperty({ format: 'uuid' })
  moduleId!: string;

  @ApiProperty()
  moduleTitle!: string;

  @ApiProperty({ example: false })
  completed!: boolean;
}

class ModuleSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ enum: ModuleType })
  type!: ModuleType;

  @ApiProperty()
  order!: number;

  @ApiProperty({ type: [LessonSummaryDto] })
  lessons!: LessonSummaryDto[];
}

class ProgressSummaryDto {
  @ApiProperty({ example: 12 })
  completedLessons!: number;

  @ApiProperty({ example: 40 })
  totalLessons!: number;

  @ApiProperty({ example: 30 })
  progressPercent!: number;

  @ApiProperty({ example: 74 })
  totalMinutes!: number;

  @ApiProperty({ example: 5 })
  activeDays!: number;
}

export class ListModulesResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: ProgressSummaryDto })
  summary!: ProgressSummaryDto;

  @ApiProperty({ type: [ModuleSummaryDto] })
  data!: ModuleSummaryDto[];
}

class LessonDataDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ nullable: true })
  videoUrl!: string | null;

  @ApiProperty({ nullable: true })
  thumbnail!: string | null;

  @ApiProperty({ nullable: true })
  duration!: number | null;

  @ApiProperty()
  order!: number;

  @ApiProperty({ format: 'uuid' })
  moduleId!: string;

  @ApiProperty()
  moduleTitle!: string;

  @ApiProperty({ example: false })
  completed!: boolean;
}

class ProgressDataDto {
  @ApiProperty({ example: 12 })
  completedLessons!: number;

  @ApiProperty({ example: 40 })
  totalLessons!: number;

  @ApiProperty({ example: 30 })
  progressPercent!: number;
}

export class LessonDetailsResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: LessonDataDto })
  data!: LessonDataDto;
}

export class CompleteLessonResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: ProgressDataDto })
  data!: ProgressDataDto;
}
