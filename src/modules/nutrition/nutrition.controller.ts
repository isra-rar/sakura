import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ListDishesResponseDto } from './dto/dish-response.dto';
import { NutritionService } from './nutrition.service';

@ApiTags('Nutrition')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'nutrition', version: '1' })
export class NutritionController {
  constructor(private readonly nutritionService: NutritionService) {}

  @Get('dishes')
  @ApiOperation({ summary: 'Listar pratos publicados para montagem do plano alimentar' })
  @ApiResponse({ status: 200, type: ListDishesResponseDto })
  async listDishes(): Promise<ListDishesResponseDto> {
    return this.nutritionService.listDishes();
  }
}
