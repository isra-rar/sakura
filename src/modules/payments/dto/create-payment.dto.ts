import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateCheckoutDto {
  @ApiProperty()
  @IsString({ message: 'O nome deve ser um texto.' })
  @IsNotEmpty({ message: 'Informe seu nome.' })
  name!: string;

  @ApiProperty()
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  email!: string;
}
