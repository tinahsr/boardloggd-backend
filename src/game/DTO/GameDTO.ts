import { ApiProperty } from '@nestjs/swagger';
import type { Game } from '../Game.js';
import { GenreDTO } from './GenreDTO.js';
import { TagDTO } from './TagDTO.js';

export class GameDTO {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: String, nullable: true })
  imageUrl: string | null;

  @ApiProperty()
  description: string;

  @ApiProperty()
  minPlayerCount: number;

  @ApiProperty()
  maxPlayerCount: number;

  @ApiProperty()
  publisher: string;

  @ApiProperty({ type: () => GenreDTO, isArray: true })
  genres: GenreDTO[];

  @ApiProperty({ type: () => TagDTO, isArray: true })
  tags: TagDTO[];

  @ApiProperty({ type: Number, nullable: true })
  rating: number | null;

  static fromEntity(game: Game): GameDTO {
    const dto = new GameDTO();
    dto.id = game.id;
    dto.name = game.name;
    dto.imageUrl = game.imageUrl;
    dto.description = game.description;
    dto.minPlayerCount = game.minPlayerCount;
    dto.maxPlayerCount = game.maxPlayerCount;
    dto.publisher = game.publisher;
    dto.genres = game.genres.map(GenreDTO.fromEntity);
    dto.tags = game.tags.map(TagDTO.fromEntity);
    dto.rating = game.rating;
    return dto;
  }
}
