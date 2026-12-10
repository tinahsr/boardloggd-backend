import { ApiProperty } from '@nestjs/swagger';
import { GenreDTO } from './GenreDTO.js';
import { TagDTO } from './TagDTO.js';

export class GameDTO {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  bggId: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: String, nullable: true })
  imageUrl: string | null;

  @ApiProperty()
  description: string;

  @ApiProperty()
  playerCount: number;

  @ApiProperty()
  publisher: string;

  @ApiProperty({ type: () => GenreDTO, isArray: true })
  genres: GenreDTO[];

  @ApiProperty({ type: () => TagDTO, isArray: true })
  tags: TagDTO[];

  @ApiProperty()
  rating: number;
}
