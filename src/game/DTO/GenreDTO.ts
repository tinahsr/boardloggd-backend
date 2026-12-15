import { ApiProperty } from '@nestjs/swagger';
import type { Genre } from '../Genre.js';

export class GenreDTO {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  static fromEntity(genre: Genre): GenreDTO {
    const dto = new GenreDTO();
    dto.id = genre.id;
    dto.name = genre.name;
    return dto;
  }
}
