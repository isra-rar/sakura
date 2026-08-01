import { Injectable } from '@nestjs/common';
import { ListDishesResponseDto } from './dto/dish-response.dto';
import { NutritionRepository } from './nutrition.repository';

@Injectable()
export class NutritionService {
  constructor(private readonly nutritionRepository: NutritionRepository) {}

  async listDishes(): Promise<ListDishesResponseDto> {
    const dishes = await this.nutritionRepository.findPublishedDishes();

    return {
      success: true,
      data: dishes.map((dish) => ({
        id: dish.id,
        mealType: dish.mealType,
        title: dish.title,
        description: dish.description,
        portions: dish.portions,
        calories: dish.calories,
        icon: dish.icon,
        tags: dish.tags,
        restrictions: dish.restrictions,
      })),
    };
  }
}
