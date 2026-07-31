import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { UpsertProfileDto, AddWeightRecordDto, SaveNutritionPlanDto } from './dto/profile-request.dto';
import {
  DeleteNutritionPlanResponseDto,
  NutritionPlanResponseDto,
  ProfileResponseDto,
  WeightRecordListResponseDto,
  WeightRecordResponseDto,
} from './dto/profile-response.dto';
import { ProfileRepository } from './profile.repository';

@Injectable()
export class ProfileService {
  constructor(private readonly profileRepository: ProfileRepository) {}

  async getMyProfile(userId: string): Promise<ProfileResponseDto> {
    const profile = await this.profileRepository.findProfileByUserId(userId);

    return {
      success: true,
      data: profile ? this.toProfileDto(profile) : null,
    };
  }

  async upsertMyProfile(userId: string, dto: UpsertProfileDto): Promise<ProfileResponseDto> {
    const profile = await this.profileRepository.upsertProfile(userId, dto);

    return {
      success: true,
      data: this.toProfileDto(profile),
    };
  }

  async listWeightRecords(userId: string): Promise<WeightRecordListResponseDto> {
    const records = await this.profileRepository.listWeightRecords(userId);

    return {
      success: true,
      data: records.map((record) => ({
        id: record.id,
        peso: record.peso.toFixed(2),
        recordedAt: record.recordedAt.toISOString(),
      })),
    };
  }

  async addWeightRecord(userId: string, dto: AddWeightRecordDto): Promise<WeightRecordResponseDto> {
    const profile = await this.profileRepository.findProfileByUserId(userId);

    if (!profile) {
      throw new ConflictException('Complete seu perfil antes de registrar o peso.');
    }

    const record = await this.profileRepository.createWeightRecord(userId, dto.peso);

    return {
      success: true,
      data: {
        id: record.id,
        peso: record.peso.toFixed(2),
        recordedAt: record.recordedAt.toISOString(),
      },
    };
  }

  async getNutritionPlan(userId: string): Promise<NutritionPlanResponseDto> {
    const plan = await this.profileRepository.findNutritionPlan(userId);

    return {
      success: true,
      data: plan
        ? {
            calorias: plan.calorias,
            refeicoes: plan.refeicoes as unknown[],
            respostas: plan.respostas as Record<string, unknown>,
          }
        : null,
    };
  }

  async saveNutritionPlan(userId: string, dto: SaveNutritionPlanDto): Promise<NutritionPlanResponseDto> {
    const plan = await this.profileRepository.saveNutritionPlan(userId, dto);

    return {
      success: true,
      data: {
        calorias: plan.calorias,
        refeicoes: plan.refeicoes as unknown[],
        respostas: plan.respostas as Record<string, unknown>,
      },
    };
  }

  async deleteNutritionPlan(userId: string): Promise<DeleteNutritionPlanResponseDto> {
    await this.profileRepository.deleteNutritionPlan(userId);

    return { success: true };
  }

  private toProfileDto(profile: {
    nome: string;
    idade: number;
    altura: number;
    pesoInicial: Prisma.Decimal;
    pesoAtual: Prisma.Decimal;
    pesoMeta: Prisma.Decimal;
    incomodos: string[];
    atividade: string;
    objetivo: string;
  }) {
    return {
      nome: profile.nome,
      idade: profile.idade,
      altura: profile.altura,
      pesoInicial: profile.pesoInicial.toFixed(2),
      pesoAtual: profile.pesoAtual.toFixed(2),
      pesoMeta: profile.pesoMeta.toFixed(2),
      incomodos: profile.incomodos,
      atividade: profile.atividade,
      objetivo: profile.objetivo,
    };
  }
}
