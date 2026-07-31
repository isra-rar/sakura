import { ModuleType, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const TEST_VIDEO_URL = 'https://www.youtube.com/watch?v=FTReyLtniJE';

async function main(): Promise<void> {
  await prisma.progress.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();

  const fundamentalsModule = await prisma.module.create({
    data: {
      title: 'Fundamentos Sakura',
      description: 'Base do programa para criação do hábito diário.',
      type: ModuleType.GENERAL,
      order: 1,
      isPublished: true,
      lessons: {
        create: [
          {
            title: 'Boas-vindas e objetivos',
            description: 'Entenda como usar a plataforma e manter constância.',
            order: 1,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 8,
          },
          {
            title: 'Aquecimento inicial',
            description: 'Ativação leve para reduzir risco de lesão.',
            order: 2,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 12,
          },
        ],
      },
    },
  });

  const workoutsModule = await prisma.module.create({
    data: {
      title: 'Treinos Sakura',
      description: 'Sequências guiadas por região do corpo, sem impacto.',
      type: ModuleType.WORKOUT,
      order: 2,
      isPublished: true,
      lessons: {
        create: [
          {
            title: 'Ativação profunda',
            description: 'Fortalecimento do core com movimentos suaves.',
            focusArea: 'Barriga/Core',
            icon: '◉',
            order: 1,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 14,
          },
          {
            title: 'Glúteos firmes e leves',
            description: 'Ativação de glúteos sem sobrecarregar as articulações.',
            focusArea: 'Glúteos',
            icon: '◇',
            order: 2,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 12,
          },
          {
            title: 'Pernas fortes em casa',
            description: 'Fortalecimento de pernas e coxas com peso corporal.',
            focusArea: 'Pernas/Coxas',
            icon: '⌁',
            order: 3,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 18,
          },
          {
            title: 'Braços sem impacto',
            description: 'Tonificação de braços com movimentos controlados.',
            focusArea: 'Braços',
            icon: '✦',
            order: 4,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 9,
          },
          {
            title: 'Postura e costas',
            description: 'Fortalecimento das costas para melhorar a postura.',
            focusArea: 'Costas',
            icon: '◒',
            order: 5,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 10,
          },
          {
            title: 'Sakura corpo inteiro',
            description: 'Treino completo combinando todas as regiões.',
            focusArea: 'Corpo todo',
            icon: '✿',
            order: 6,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 20,
          },
        ],
      },
    },
  });

  const recoveryModule = await prisma.module.create({
    data: {
      title: 'Recuperação e Mobilidade',
      description: 'Alívio e cuidado guiado por região de dor.',
      type: ModuleType.RECOVERY,
      order: 3,
      isPublished: true,
      lessons: {
        create: [
          {
            title: 'Alívio suave para os joelhos',
            description: 'Mobilidade e alongamento para os joelhos.',
            focusArea: 'Joelhos',
            icon: '◌',
            order: 1,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 7,
          },
          {
            title: 'Cervical leve e relaxada',
            description: 'Liberação de tensão na região do pescoço.',
            focusArea: 'Pescoço/Cervical',
            icon: '⌁',
            order: 2,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 6,
          },
          {
            title: 'Cuidado com a lombar',
            description: 'Alongamento e fortalecimento leve da lombar.',
            focusArea: 'Lombar',
            icon: '♡',
            order: 3,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 9,
          },
          {
            title: 'Quadril com mais liberdade',
            description: 'Mobilidade de quadril para o dia a dia.',
            focusArea: 'Quadril',
            icon: '◇',
            order: 4,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 8,
          },
          {
            title: 'Ombros sem tensão',
            description: 'Liberação de tensão nos ombros.',
            focusArea: 'Ombros',
            icon: '✦',
            order: 5,
            isPublished: true,
            videoUrl: TEST_VIDEO_URL,
            duration: 6,
          },
        ],
      },
    },
  });

  const totalLessons = await prisma.lesson.count({
    where: {
      moduleId: { in: [fundamentalsModule.id, workoutsModule.id, recoveryModule.id] },
    },
  });

  console.log(`Seed concluido: 3 modulos e ${totalLessons} aulas publicadas.`);
}

main()
  .catch((error: unknown) => {
    console.error('Falha ao executar seed do Prisma.', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
