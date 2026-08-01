import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { ProgramResponseDto } from './dto/program-response.dto';
import { ProgramService } from './program.service';

@ApiTags('Program')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'program', version: '1' })
export class ProgramController {
  constructor(private readonly programService: ProgramService) {}

  @Get()
  @ApiOperation({ summary: 'Buscar o treino do dia atual do programa de 21 dias' })
  @ApiResponse({ status: 200, type: ProgramResponseDto })
  async getProgram(
    @CurrentUser() currentUser: AuthenticatedRequestUser,
  ): Promise<ProgramResponseDto> {
    return this.programService.getProgram(currentUser);
  }

  @Post('complete')
  @ApiOperation({ summary: 'Concluir o treino do dia atual do usuário autenticado' })
  @ApiResponse({ status: 200, type: ProgramResponseDto })
  async completeCurrentDay(
    @CurrentUser() currentUser: AuthenticatedRequestUser,
  ): Promise<ProgramResponseDto> {
    return this.programService.completeCurrentDay(currentUser);
  }
}
