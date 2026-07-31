import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import {
  CompleteLessonResponseDto,
  LessonDetailsResponseDto,
  ListModulesResponseDto,
} from './dto/lesson-response.dto';
import { LessonsService } from './lessons.service';

@ApiTags('Lessons')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'lessons', version: '1' })
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar módulos e aulas publicadas' })
  @ApiResponse({ status: 200, type: ListModulesResponseDto })
  async listModules(
    @CurrentUser() currentUser: AuthenticatedRequestUser,
  ): Promise<ListModulesResponseDto> {
    return this.lessonsService.listModules(currentUser);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar detalhes da aula' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, type: LessonDetailsResponseDto })
  async getLessonById(
    @Param('id') lessonId: string,
    @CurrentUser() currentUser: AuthenticatedRequestUser,
  ): Promise<LessonDetailsResponseDto> {
    return this.lessonsService.getLessonById(lessonId, currentUser);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Concluir aula do usuário autenticado' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, type: CompleteLessonResponseDto })
  async completeLesson(
    @Param('id') lessonId: string,
    @CurrentUser() currentUser: AuthenticatedRequestUser,
  ): Promise<CompleteLessonResponseDto> {
    return this.lessonsService.completeLesson(lessonId, currentUser);
  }
}
