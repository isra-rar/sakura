import { ApiProperty } from '@nestjs/swagger';
import { MealType } from '@prisma/client';

export class DishDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: MealType })
  mealType!: MealType;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  portions!: string;

  @ApiProperty()
  calories!: number;

  @ApiProperty()
  icon!: string;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty({ type: [String] })
  restrictions!: string[];
}

export class ListDishesResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: [DishDto] })
  data!: DishDto[];
}
