import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength } from 'class-validator';

const MAX_AVATAR_BASE64_LENGTH = 2_800_000;

export class UpdateAvatarDto {
  @ApiProperty({ example: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...' })
  @IsString({ message: 'A foto deve ser enviada como texto base64.' })
  @Matches(/^data:image\/(png|jpe?g|webp);base64,/, {
    message: 'A foto deve estar no formato data:image/(png|jpeg|webp);base64,...',
  })
  @MaxLength(MAX_AVATAR_BASE64_LENGTH, {
    message: 'A foto é muito grande. Envie uma imagem de até 2MB.',
  })
  avatar!: string;
}
