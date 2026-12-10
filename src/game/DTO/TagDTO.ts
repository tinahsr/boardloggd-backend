import { ApiProperty } from '@nestjs/swagger';

export class TagDTO {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;
}
