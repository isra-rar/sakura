import { ApiProperty } from '@nestjs/swagger';

export class ProfileDataDto {
  @ApiProperty()
  nome!: string;

  @ApiProperty()
  idade!: number;

  @ApiProperty()
  altura!: number;

  @ApiProperty()
  pesoInicial!: string;

  @ApiProperty()
  pesoAtual!: string;

  @ApiProperty()
  pesoMeta!: string;

  @ApiProperty({ type: [String] })
  incomodos!: string[];

  @ApiProperty()
  atividade!: string;

  @ApiProperty()
  objetivo!: string;
}

export class WeightRecordDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  peso!: string;

  @ApiProperty()
  recordedAt!: string;
}

export class NutritionPlanDto {
  @ApiProperty()
  calorias!: number;

  @ApiProperty({ type: Object, isArray: true })
  refeicoes!: unknown[];

  @ApiProperty({ type: Object })
  respostas!: Record<string, unknown>;
}

export class ProfileResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: ProfileDataDto, nullable: true })
  data!: ProfileDataDto | null;
}

export class WeightRecordListResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: [WeightRecordDto] })
  data!: WeightRecordDto[];
}

export class WeightRecordResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: WeightRecordDto })
  data!: WeightRecordDto;
}

export class NutritionPlanResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: NutritionPlanDto, nullable: true })
  data!: NutritionPlanDto | null;
}

export class DeleteNutritionPlanResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}
