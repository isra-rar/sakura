import { NotFoundException } from '@nestjs/common';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { UserRole } from '../../common/enums/user-role.enum';
import { LessonsRepository } from './lessons.repository';
import { LessonsService } from './lessons.service';

describe('LessonsService', () => {
  let service: LessonsService;
  let repository: jest.Mocked<LessonsRepository>;

  const currentUser: AuthenticatedRequestUser = {
    userId: 'user-id',
    email: 'user@email.com',
    role: UserRole.USER,
  };

  beforeEach(() => {
    repository = {
      findPublishedLessonById: jest.fn(),
      findProgressByUserAndLesson: jest.fn(),
      markLessonAsCompleted: jest.fn(),
      countPublishedLessons: jest.fn(),
      countCompletedLessonsByUser: jest.fn(),
    } as unknown as jest.Mocked<LessonsRepository>;

    service = new LessonsService(repository);
  });

  it('deve marcar aula como concluída e retornar progressão inteira', async () => {
    repository.findPublishedLessonById.mockResolvedValue({
      id: 'lesson-id',
      moduleId: 'module-id',
      title: 'Aula 1',
      description: null,
      videoUrl: null,
      thumbnail: null,
      duration: null,
      order: 1,
      isPublished: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      module: { id: 'module-id', title: 'Módulo 1' },
    });
    repository.countCompletedLessonsByUser.mockResolvedValue(1);
    repository.countPublishedLessons.mockResolvedValue(3);

    const result = await service.completeLesson('lesson-id', currentUser);

    expect(repository.markLessonAsCompleted).toHaveBeenCalledWith('user-id', 'lesson-id');
    expect(result.success).toBe(true);
    expect(result.data.progressPercent).toBe(33);
  });

  it('deve retornar erro quando aula não existir', async () => {
    repository.findPublishedLessonById.mockResolvedValue(null);

    await expect(service.completeLesson('missing', currentUser)).rejects.toThrow(NotFoundException);
  });

  it('deve retornar aula com status de conclusão do usuário', async () => {
    repository.findPublishedLessonById.mockResolvedValue({
      id: 'lesson-id',
      moduleId: 'module-id',
      title: 'Aula 1',
      description: 'Descrição',
      videoUrl: null,
      thumbnail: null,
      duration: null,
      order: 1,
      isPublished: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      module: { id: 'module-id', title: 'Módulo 1' },
    });
    repository.findProgressByUserAndLesson.mockResolvedValue({
      id: 'progress-id',
      userId: 'user-id',
      lessonId: 'lesson-id',
      completed: true,
      completedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.getLessonById('lesson-id', currentUser);

    expect(result.success).toBe(true);
    expect(result.data.completed).toBe(true);
  });
});
