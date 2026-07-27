import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  await prisma.progress.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();

  const fundamentalsModule = await prisma.module.create({
    data: {
      title: 'Fundamentos Sakura',
      description: 'Base do programa para criação do hábito diário.',
      order: 1,
      isPublished: true,
      lessons: {
        create: [
          {
            title: 'Boas-vindas e objetivos',
            description: 'Entenda como usar a plataforma e manter constância.',
            order: 1,
            isPublished: true,
            duration: 8,
          },
          {
            title: 'Aquecimento inicial',
            description: 'Ativação leve para reduzir risco de lesão.',
            order: 2,
            isPublished: true,
            duration: 12,
          },
          {
            title: 'Treino de mobilidade',
            description: 'Sequência para melhorar movimento e postura.',
            order: 3,
            isPublished: true,
            duration: 15,
          },
        ],
      },
    },
    include: {
      lessons: true,
    },
  });

  const evolutionModule = await prisma.module.create({
    data: {
      title: 'Evolucao e resistencia',
      description: 'Progressao de carga e controle de ritmo.',
      order: 2,
      isPublished: true,
      lessons: {
        create: [
          {
            title: 'Treino funcional nivel 1',
            description: 'Circuito curto para consolidar tecnica.',
            order: 1,
            isPublished: true,
            duration: 18,
          },
          {
            title: 'Treino funcional nivel 2',
            description: 'Aumento de intensidade com foco em seguranca.',
            order: 2,
            isPublished: true,
            duration: 22,
          },
          {
            title: 'Recuperacao ativa',
            description: 'Desaceleracao e alongamento guiado.',
            order: 3,
            isPublished: true,
            duration: 10,
          },
        ],
      },
    },
    include: {
      lessons: true,
    },
  });

  const totalLessons = fundamentalsModule.lessons.length + evolutionModule.lessons.length;
  console.log(`Seed concluido: ${2} modulos e ${totalLessons} aulas publicadas.`);
}

main()
  .catch((error: unknown) => {
    console.error('Falha ao executar seed do Prisma.', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
