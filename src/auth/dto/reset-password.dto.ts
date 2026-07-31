import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ description: 'Token recebido por e-mail.' })
  @IsString({ message: 'O token deve ser um texto.' })
  @MinLength(1, { message: 'O token é obrigatório.' })
  token!: string;

  @ApiProperty({ minLength: 8, example: 'novaSenhaForte123' })
  @IsString({ message: 'A nova senha deve ser um texto.' })
  @MinLength(8, { message: 'A nova senha deve ter no mínimo 8 caracteres.' })
  newPassword!: string;
}
