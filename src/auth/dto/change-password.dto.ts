import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ minLength: 8, example: '12345678' })
  @IsString({ message: 'A senha atual deve ser um texto.' })
  @MinLength(8, { message: 'A senha atual deve ter no mínimo 8 caracteres.' })
  currentPassword!: string;

  @ApiProperty({ minLength: 8, example: 'novaSenhaForte123' })
  @IsString({ message: 'A nova senha deve ser um texto.' })
  @MinLength(8, { message: 'A nova senha deve ter no mínimo 8 caracteres.' })
  newPassword!: string;
}
