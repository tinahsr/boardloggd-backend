import { ApiProperty } from '@nestjs/swagger';

export class BGGGameDTO {
  @ApiProperty()
  BGGId: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  publishedAt: string;
}
