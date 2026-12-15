import { ApiProperty } from '@nestjs/swagger';
import type { Tag } from '../Tag.js';

export class TagDTO {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  static fromEntity(tag: Tag): TagDTO {
    const dto = new TagDTO();
    dto.id = tag.id;
    dto.name = tag.name;
    return dto;
  }
}
