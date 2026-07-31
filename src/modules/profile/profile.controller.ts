import { Body, Controller, Delete, Get, HttpCode, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthenticatedRequestUser } from '../../common/interfaces/authenticated-request-user.interface';
import { AddWeightRecordDto, SaveNutritionPlanDto, UpsertProfileDto } from './dto/profile-request.dto';
import {
  DeleteNutritionPlanResponseDto,
  NutritionPlanResponseDto,
  ProfileResponseDto,
  WeightRecordListResponseDto,
  WeightRecordResponseDto,
} from './dto/profile-response.dto';
import { ProfileService } from './profile.service';

@ApiTags('Profile')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'profile', version: '1' })
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('me')
  @ApiOperation({ summary: 'Obter perfil do usuário autenticado' })
  @ApiResponse({ status: 200, type: ProfileResponseDto })
  async getMyProfile(@CurrentUser() user: AuthenticatedRequestUser): Promise<ProfileResponseDto> {
    return this.profileService.getMyProfile(user.userId);
  }

  @Put('me')
  @ApiOperation({ summary: 'Criar ou atualizar perfil do usuário autenticado' })
  @ApiResponse({ status: 200, type: ProfileResponseDto })
  async upsertMyProfile(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Body() dto: UpsertProfileDto,
  ): Promise<ProfileResponseDto> {
    return this.profileService.upsertMyProfile(user.userId, dto);
  }

  @Get('weight')
  @ApiOperation({ summary: 'Listar histórico de peso' })
  @ApiResponse({ status: 200, type: WeightRecordListResponseDto })
  async listWeightRecords(
    @CurrentUser() user: AuthenticatedRequestUser,
  ): Promise<WeightRecordListResponseDto> {
    return this.profileService.listWeightRecords(user.userId);
  }

  @Post('weight')
  @HttpCode(201)
  @ApiOperation({ summary: 'Registrar novo peso' })
  @ApiResponse({ status: 201, type: WeightRecordResponseDto })
  async addWeightRecord(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Body() dto: AddWeightRecordDto,
  ): Promise<WeightRecordResponseDto> {
    return this.profileService.addWeightRecord(user.userId, dto);
  }

  @Get('nutrition-plan')
  @ApiOperation({ summary: 'Obter plano nutricional salvo' })
  @ApiResponse({ status: 200, type: NutritionPlanResponseDto })
  async getNutritionPlan(
    @CurrentUser() user: AuthenticatedRequestUser,
  ): Promise<NutritionPlanResponseDto> {
    return this.profileService.getNutritionPlan(user.userId);
  }

  @Post('nutrition-plan')
  @ApiOperation({ summary: 'Salvar plano nutricional gerado' })
  @ApiResponse({ status: 201, type: NutritionPlanResponseDto })
  async saveNutritionPlan(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Body() dto: SaveNutritionPlanDto,
  ): Promise<NutritionPlanResponseDto> {
    return this.profileService.saveNutritionPlan(user.userId, dto);
  }

  @Delete('nutrition-plan')
  @HttpCode(200)
  @ApiOperation({ summary: 'Remover plano nutricional para refazer o quiz' })
  @ApiResponse({ status: 200, type: DeleteNutritionPlanResponseDto })
  async deleteNutritionPlan(
    @CurrentUser() user: AuthenticatedRequestUser,
  ): Promise<DeleteNutritionPlanResponseDto> {
    return this.profileService.deleteNutritionPlan(user.userId);
  }
}
