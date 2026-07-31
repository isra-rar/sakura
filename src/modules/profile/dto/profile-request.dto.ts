import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

const ATIVIDADE_OPTIONS = ['sedentaria', 'leve', 'moderada'];
const OBJETIVO_OPTIONS = ['emagrecer', 'tonificar', 'mobilidade', 'bem_estar'];

export class UpsertProfileDto {
  @ApiProperty({ example: 'Ana' })
  @IsString({ message: 'O nome deve ser um texto.' })
  @MinLength(1, { message: 'Informe seu nome.' })
  nome!: string;

  @ApiProperty({ example: 52 })
  @IsInt({ message: 'A idade deve ser um número inteiro.' })
  @Min(13, { message: 'A idade mínima é 13 anos.' })
  @Max(120, { message: 'A idade máxima é 120 anos.' })
  idade!: number;

  @ApiProperty({ example: 164 })
  @IsInt({ message: 'A altura deve ser um número inteiro.' })
  @Min(100, { message: 'A altura mínima é 100 cm.' })
  @Max(250, { message: 'A altura máxima é 250 cm.' })
  altura!: number;

  @ApiProperty({ example: 78 })
  @IsNumber({}, { message: 'O peso atual deve ser um número.' })
  @Min(30, { message: 'O peso mínimo é 30 kg.' })
  @Max(300, { message: 'O peso máximo é 300 kg.' })
  pesoAtual!: number;

  @ApiProperty({ example: 68 })
  @IsNumber({}, { message: 'A meta de peso deve ser um número.' })
  @Min(30, { message: 'A meta de peso mínima é 30 kg.' })
  @Max(300, { message: 'A meta de peso máxima é 300 kg.' })
  pesoMeta!: number;

  @ApiProperty({ type: [String], example: ['Barriga'] })
  @IsArray({ message: 'Os incômodos devem ser uma lista.' })
  @IsString({ each: true, message: 'Cada incômodo deve ser um texto.' })
  incomodos!: string[];

  @ApiProperty({ enum: ATIVIDADE_OPTIONS, example: 'leve' })
  @IsIn(ATIVIDADE_OPTIONS, { message: 'Selecione um nível de atividade válido.' })
  atividade!: string;

  @ApiProperty({ enum: OBJETIVO_OPTIONS, example: 'emagrecer' })
  @IsIn(OBJETIVO_OPTIONS, { message: 'Selecione um objetivo válido.' })
  objetivo!: string;
}

export class AddWeightRecordDto {
  @ApiProperty({ example: 77.5 })
  @IsNumber({}, { message: 'O peso deve ser um número.' })
  @Min(30, { message: 'O peso mínimo é 30 kg.' })
  @Max(300, { message: 'O peso máximo é 300 kg.' })
  peso!: number;
}

export class SaveNutritionPlanDto {
  @ApiProperty({ example: 1600 })
  @IsInt({ message: 'As calorias devem ser um número inteiro.' })
  @Min(800, { message: 'As calorias mínimas são 800.' })
  @Max(4000, { message: 'As calorias máximas são 4000.' })
  calorias!: number;

  @ApiProperty({ type: Object, isArray: true })
  @IsArray({ message: 'As refeições devem ser uma lista.' })
  refeicoes!: unknown[];

  @ApiProperty({ type: Object })
  @IsObject({ message: 'As respostas devem ser um objeto.' })
  respostas!: Record<string, unknown>;
}
