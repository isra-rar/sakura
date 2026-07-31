import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ProfileRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findProfileByUserId(userId: string) {
    return this.prisma.userProfile.findUnique({ where: { userId } });
  }

  async upsertProfile(
    userId: string,
    data: {
      nome: string;
      idade: number;
      altura: number;
      pesoAtual: number;
      pesoMeta: number;
      incomodos: string[];
      atividade: string;
      objetivo: string;
    },
  ) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        nome: data.nome,
        idade: data.idade,
        altura: data.altura,
        pesoInicial: new Prisma.Decimal(data.pesoAtual),
        pesoAtual: new Prisma.Decimal(data.pesoAtual),
        pesoMeta: new Prisma.Decimal(data.pesoMeta),
        incomodos: data.incomodos,
        atividade: data.atividade,
        objetivo: data.objetivo,
      },
      update: {
        nome: data.nome,
        idade: data.idade,
        altura: data.altura,
        pesoAtual: new Prisma.Decimal(data.pesoAtual),
        pesoMeta: new Prisma.Decimal(data.pesoMeta),
        incomodos: data.incomodos,
        atividade: data.atividade,
        objetivo: data.objetivo,
      },
    });
  }

  async listWeightRecords(userId: string) {
    return this.prisma.weightRecord.findMany({
      where: { userId },
      orderBy: { recordedAt: 'asc' },
    });
  }

  async createWeightRecord(userId: string, peso: number) {
    const [record] = await this.prisma.$transaction([
      this.prisma.weightRecord.create({
        data: { userId, peso: new Prisma.Decimal(peso) },
      }),
      this.prisma.userProfile.update({
        where: { userId },
        data: { pesoAtual: new Prisma.Decimal(peso) },
      }),
    ]);

    return record;
  }

  async findNutritionPlan(userId: string) {
    return this.prisma.nutritionPlan.findUnique({ where: { userId } });
  }

  async saveNutritionPlan(
    userId: string,
    data: { calorias: number; refeicoes: unknown[]; respostas: Record<string, unknown> },
  ) {
    return this.prisma.nutritionPlan.upsert({
      where: { userId },
      create: {
        userId,
        calorias: data.calorias,
        refeicoes: data.refeicoes as Prisma.InputJsonValue,
        respostas: data.respostas as Prisma.InputJsonValue,
      },
      update: {
        calorias: data.calorias,
        refeicoes: data.refeicoes as Prisma.InputJsonValue,
        respostas: data.respostas as Prisma.InputJsonValue,
      },
    });
  }

  async deleteNutritionPlan(userId: string) {
    await this.prisma.nutritionPlan.deleteMany({ where: { userId } });
  }
}
