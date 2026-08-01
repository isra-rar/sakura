import { MealType, ModuleType, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const TEST_VIDEO_URL = 'https://play.tynk.ai/p/ba91229f-76ed-4112-b120-8ac7fdd962f3';

type DishSeed = {
  mealType: MealType;
  title: string;
  description: string;
  portions: string;
  calories: number;
  icon: string;
  tags: string[];
  restrictions: string[];
};

const DISHES: DishSeed[] = [
  // Café da manhã
  {
    mealType: MealType.BREAKFAST,
    title: 'Omelete de ervas com mamão e chia',
    description: 'Proteína e fibras para começar bem.',
    portions: '2 ovos (100g) • 100g de mamão • 1 colher (sopa) de chia (10g)',
    calories: 280,
    icon: '◍',
    tags: ['Ovo', 'Frutas'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Iogurte com aveia e frutas vermelhas',
    description: 'Combinação leve e cheia de fibras.',
    portions: '1 pote (170g) de iogurte natural • 3 colheres (sopa) de aveia (30g) • 100g de frutas vermelhas',
    calories: 310,
    icon: '◐',
    tags: ['Iogurte', 'Aveia', 'Frutas'],
    restrictions: ['Vegetariana'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Tapioca com queijo branco e tomate',
    description: 'Prática e sem glúten.',
    portions: '1 tapioca média (2 colheres de goma, 50g) • 30g de queijo branco • tomate a gosto',
    calories: 260,
    icon: '▣',
    tags: ['Tapioca'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Pão integral com ovo mexido e abacate',
    description: 'Gorduras boas e proteína.',
    portions: '2 fatias de pão integral (50g) • 1 ovo mexido (50g) • 1/4 de abacate (50g)',
    calories: 340,
    icon: '◍',
    tags: ['Ovo'],
    restrictions: ['Vegetariana'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Vitamina de banana com aveia',
    description: 'Rápida para dias corridos.',
    portions: '1 banana média (100g) • 2 colheres (sopa) de aveia (20g) • 200ml de leite ou bebida vegetal',
    calories: 270,
    icon: '◒',
    tags: ['Frutas', 'Aveia'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Panqueca de aveia e banana',
    description: 'Doce natural, sem açúcar adicionado.',
    portions: '2 ovos (100g) • 3 colheres (sopa) de aveia (30g) • 1 banana amassada (100g)',
    calories: 320,
    icon: '▣',
    tags: ['Aveia', 'Frutas'],
    restrictions: ['Vegetariana'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Frutas picadas com granola sem glúten',
    description: 'Leve, colorido e sem glúten.',
    portions: '200g de frutas picadas • 2 colheres (sopa) de granola sem glúten (30g)',
    calories: 230,
    icon: '❋',
    tags: ['Frutas'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten', 'Diabetes'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Ovos mexidos com legumes salteados',
    description: 'Proteína e vegetais logo cedo.',
    portions: '2 ovos (100g) • 100g de legumes salteados (pimentão, cebola, espinafre)',
    calories: 250,
    icon: '◍',
    tags: ['Ovo', 'Legumes'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Mingau de aveia com canela',
    description: 'Aconchegante e nutritivo.',
    portions: '4 colheres (sopa) de aveia (40g) • 200ml de leite ou bebida vegetal • canela a gosto',
    calories: 260,
    icon: '◒',
    tags: ['Aveia'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Tapioca de frango desfiado',
    description: 'Mais proteína para começar o dia.',
    portions: '1 tapioca média (50g) • 80g de frango desfiado',
    calories: 310,
    icon: '▣',
    tags: ['Tapioca', 'Frango'],
    restrictions: ['Sem glúten'],
  },
  {
    mealType: MealType.BREAKFAST,
    title: 'Salada de frutas com iogurte e chia',
    description: 'Fresca e rica em fibras.',
    portions: '150g de frutas picadas • 1 pote (100g) de iogurte natural • 1 colher (sopa) de chia (10g)',
    calories: 220,
    icon: '❋',
    tags: ['Frutas', 'Iogurte'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  // Almoço
  {
    mealType: MealType.LUNCH,
    title: 'Frango grelhado, arroz, feijão e legumes',
    description: 'Metade do prato com verduras.',
    portions: '120g de frango grelhado • 4 colheres (sopa) de arroz (100g) • 1 concha de feijão (80g) • 100g de legumes refogados',
    calories: 520,
    icon: '◈',
    tags: ['Frango', 'Arroz', 'Feijão', 'Legumes'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Peixe assado, arroz, feijão e legumes',
    description: 'Leve e rico em ômega 3.',
    portions: '150g de peixe assado • 4 colheres (sopa) de arroz (100g) • 1 concha de feijão (80g) • 100g de legumes refogados',
    calories: 480,
    icon: '◈',
    tags: ['Peixe', 'Arroz', 'Feijão', 'Legumes'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Bowl de frango com legumes e arroz integral',
    description: 'Prático de montar e colorido.',
    portions: '120g de frango em cubos • 100g de legumes assados • 4 colheres (sopa) de arroz integral (100g)',
    calories: 470,
    icon: '▤',
    tags: ['Frango', 'Legumes', 'Arroz'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Feijoada leve de legumes com arroz',
    description: 'Versão vegetariana e leve.',
    portions: '1 concha de feijão (100g) • 100g de legumes variados • 4 colheres (sopa) de arroz (100g)',
    calories: 410,
    icon: '▤',
    tags: ['Feijão', 'Legumes', 'Arroz'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Peixe grelhado com purê e legumes',
    description: 'Suave e fácil de digerir.',
    portions: '150g de peixe grelhado • 100g de purê de batata • 100g de legumes no vapor',
    calories: 430,
    icon: '◈',
    tags: ['Peixe', 'Legumes'],
    restrictions: ['Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Omelete recheado com legumes e arroz',
    description: 'Opção vegetariana e completa.',
    portions: '3 ovos (150g) • 100g de legumes • 3 colheres (sopa) de arroz (80g)',
    calories: 450,
    icon: '◍',
    tags: ['Ovo', 'Legumes', 'Arroz'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Frango ao curry com legumes',
    description: 'Toque especial no almoço.',
    portions: '120g de frango em cubos • 100g de legumes • 1 colher (sopa) de azeite (10g)',
    calories: 440,
    icon: '◈',
    tags: ['Frango', 'Legumes'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Salada completa com frango e grão-de-bico',
    description: 'Fresca, leve e nutritiva.',
    portions: '100g de frango desfiado • 100g de folhas verdes • 4 colheres (sopa) de grão-de-bico (80g)',
    calories: 400,
    icon: '❁',
    tags: ['Frango', 'Legumes', 'Feijão'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Peixe ao forno com legumes e arroz integral',
    description: 'Assado sem excesso de gordura.',
    portions: '150g de peixe assado • 100g de legumes • 4 colheres (sopa) de arroz integral (100g)',
    calories: 460,
    icon: '◈',
    tags: ['Peixe', 'Legumes', 'Arroz'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Estrogonofe leve de frango com arroz',
    description: 'Versão mais leve do clássico.',
    portions: '120g de frango • 4 colheres (sopa) de arroz (100g) • molho leve de tomate',
    calories: 490,
    icon: '▤',
    tags: ['Frango', 'Arroz'],
    restrictions: ['Sem glúten'],
  },
  {
    mealType: MealType.LUNCH,
    title: 'Feijão tropeiro com ovo e legumes',
    description: 'Sabor caseiro e nutritivo.',
    portions: '1 concha de feijão (100g) • 1 ovo (50g) • 100g de legumes salteados',
    calories: 440,
    icon: '▤',
    tags: ['Feijão', 'Ovo', 'Legumes'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  // Lanches
  {
    mealType: MealType.SNACK,
    title: 'Tapioca com queijo branco',
    description: 'Prático para dias corridos.',
    portions: '1 tapioca média (50g) • 30g de queijo branco',
    calories: 220,
    icon: '▣',
    tags: ['Tapioca'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Banana com aveia e canela',
    description: 'Doce natural e saciante.',
    portions: '1 banana média (100g) • 2 colheres (sopa) de aveia (20g) • canela a gosto',
    calories: 190,
    icon: '❋',
    tags: ['Frutas', 'Aveia'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Iogurte com granola',
    description: 'Rápido e crocante.',
    portions: '1 pote (170g) de iogurte natural • 2 colheres (sopa) de granola (25g)',
    calories: 210,
    icon: '◐',
    tags: ['Iogurte'],
    restrictions: ['Vegetariana'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Mix de frutas frescas',
    description: 'Leve e refrescante.',
    portions: '200g de frutas frescas picadas',
    calories: 120,
    icon: '❋',
    tags: ['Frutas'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten', 'Diabetes'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Ovos cozidos com legumes',
    description: 'Proteico e fácil de levar.',
    portions: '2 ovos cozidos (100g) • 50g de legumes crus',
    calories: 180,
    icon: '◍',
    tags: ['Ovo', 'Legumes'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Vitamina de frutas com iogurte',
    description: 'Cremosa e nutritiva.',
    portions: '150g de frutas • 1 pote (100g) de iogurte natural',
    calories: 200,
    icon: '◒',
    tags: ['Frutas', 'Iogurte'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Tapioca doce com frutas',
    description: 'Toque doce sem exagero.',
    portions: '1 tapioca pequena (40g) • 80g de frutas picadas',
    calories: 210,
    icon: '▣',
    tags: ['Tapioca', 'Frutas'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Aveia com iogurte e mel',
    description: 'Energia de forma equilibrada.',
    portions: '3 colheres (sopa) de aveia (30g) • 1 pote (100g) de iogurte natural • 1 colher (chá) de mel',
    calories: 230,
    icon: '◐',
    tags: ['Aveia', 'Iogurte'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Ovo cozido com tapioca',
    description: 'Combinação prática e proteica.',
    portions: '1 ovo cozido (50g) • 1 tapioca pequena (40g)',
    calories: 200,
    icon: '◍',
    tags: ['Ovo', 'Tapioca'],
    restrictions: ['Vegetariana', 'Sem glúten'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Frutas com castanhas',
    description: 'Gorduras boas e fibras.',
    portions: '150g de frutas picadas • 1 colher (sopa) de castanhas (15g)',
    calories: 210,
    icon: '❋',
    tags: ['Frutas'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.SNACK,
    title: 'Legumes crus com homus',
    description: 'Crocante e leve.',
    portions: '100g de legumes crus (cenoura, pepino) • 3 colheres (sopa) de homus (60g)',
    calories: 150,
    icon: '❁',
    tags: ['Legumes', 'Feijão'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten', 'Diabetes'],
  },
  // Jantar
  {
    mealType: MealType.DINNER,
    title: 'Bowl morno de proteína e vegetais',
    description: 'Leve, colorido e saciante.',
    portions: '100g de proteína (frango, peixe ou ovos) • 150g de legumes variados • 1 colher (sopa) de azeite (10g)',
    calories: 380,
    icon: '◉',
    tags: ['Frango', 'Peixe', 'Ovo', 'Legumes'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Sopa de legumes com frango desfiado',
    description: 'Aconchegante para a noite.',
    portions: '100g de frango desfiado • 200g de legumes variados • caldo caseiro',
    calories: 290,
    icon: '◉',
    tags: ['Frango', 'Legumes'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Omelete leve com salada verde',
    description: 'Rápido de preparar à noite.',
    portions: '2 ovos (100g) • 100g de folhas verdes • tomate a gosto',
    calories: 260,
    icon: '◍',
    tags: ['Ovo', 'Legumes'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Peixe grelhado com legumes no vapor',
    description: 'Leve e de fácil digestão.',
    portions: '120g de peixe grelhado • 150g de legumes no vapor',
    calories: 310,
    icon: '◈',
    tags: ['Peixe', 'Legumes'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Salada de feijão com legumes e ovo',
    description: 'Fresca e proteica.',
    portions: '4 colheres (sopa) de feijão (80g) • 100g de legumes • 1 ovo cozido (50g)',
    calories: 340,
    icon: '❁',
    tags: ['Feijão', 'Legumes', 'Ovo'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Wrap integral de frango com legumes',
    description: 'Prático para noites corridas.',
    portions: '1 wrap integral (60g) • 100g de frango desfiado • 60g de legumes',
    calories: 400,
    icon: '▣',
    tags: ['Frango', 'Legumes'],
    restrictions: ['Sem lactose'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Creme de legumes com torradas integrais',
    description: 'Quentinho e reconfortante.',
    portions: '250g de legumes variados • 2 fatias de torrada integral (30g)',
    calories: 270,
    icon: '◉',
    tags: ['Legumes'],
    restrictions: ['Vegetariana', 'Sem lactose'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Omelete de claras com espinafre',
    description: 'Leve e com baixo teor de gordura.',
    portions: '4 claras (120g) • 80g de espinafre refogado',
    calories: 220,
    icon: '◍',
    tags: ['Ovo', 'Legumes'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten', 'Diabetes'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Frango desfiado com purê de abóbora',
    description: 'Doce natural da abóbora.',
    portions: '100g de frango desfiado • 150g de purê de abóbora',
    calories: 320,
    icon: '◈',
    tags: ['Frango', 'Legumes'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Salada morna de legumes e ovo poché',
    description: 'Elegante e fácil de fazer.',
    portions: '150g de legumes assados • 1 ovo poché (50g) • azeite a gosto',
    calories: 290,
    icon: '❁',
    tags: ['Legumes', 'Ovo'],
    restrictions: ['Vegetariana', 'Sem lactose', 'Sem glúten'],
  },
  {
    mealType: MealType.DINNER,
    title: 'Peixe ao molho de ervas com arroz integral',
    description: 'Aromático e leve.',
    portions: '120g de peixe • 3 colheres (sopa) de arroz integral (80g) • ervas frescas',
    calories: 360,
    icon: '◈',
    tags: ['Peixe', 'Arroz'],
    restrictions: ['Sem lactose', 'Sem glúten'],
  },
];

const WEEKLY_EXERCISES = [
  'Círculos de Braço Garça',
  'Torção Rítmica em Pé',
  'Agachamento Templo',
  'Elevação de Panturrilha',
  'Prancha Serena',
  'Ponte Sakura',
  'Alongamento Felino',
  'Passada Lateral Suave',
  'Rotação de Quadril',
  'Respiração e Relaxamento',
];

async function main(): Promise<void> {
  await prisma.workoutDayProgress.deleteMany();
  await prisma.workoutExercise.deleteMany();
  await prisma.workout.deleteMany();
  await prisma.progress.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.dish.deleteMany();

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

  const weeklyPrograms = [
    {
      weekNumber: 1,
      title: 'Semana 1 — Adaptação',
      subtitle: 'Aprender os movimentos e criar o hábito',
      duration: 15,
    },
    {
      weekNumber: 2,
      title: 'Semana 2 — Consistência',
      subtitle: 'Firmar a rotina e ganhar confiança nos movimentos',
      duration: 18,
    },
    {
      weekNumber: 3,
      title: 'Semana 3 — Superação',
      subtitle: 'Intensificar o cuidado e celebrar sua evolução',
      duration: 20,
    },
  ];

  for (const program of weeklyPrograms) {
    await prisma.workout.create({
      data: {
        weekNumber: program.weekNumber,
        title: program.title,
        subtitle: program.subtitle,
        duration: program.duration,
        isPublished: true,
        exercises: {
          create: WEEKLY_EXERCISES.map((title, index) => ({
            title,
            durationSeconds: 30,
            videoUrl: TEST_VIDEO_URL,
            order: index + 1,
          })),
        },
      },
    });
  }

  const totalWorkoutExercises = await prisma.workoutExercise.count();

  await prisma.dish.createMany({
    data: DISHES.map((dish) => ({ ...dish, isPublished: true })),
  });
  const totalDishes = await prisma.dish.count();

  console.log(`Seed concluido: 3 modulos e ${totalLessons} aulas publicadas.`);
  console.log(
    `Seed concluido: ${weeklyPrograms.length} treinos semanais e ${totalWorkoutExercises} exercicios publicados.`,
  );
  console.log(`Seed concluido: ${totalDishes} pratos de nutricao publicados.`);
}

main()
  .catch((error: unknown) => {
    console.error('Falha ao executar seed do Prisma.', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
