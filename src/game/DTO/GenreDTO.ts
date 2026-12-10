import { ApiProperty } from '@nestjs/swagger';

export class GenreDTO {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;
}
