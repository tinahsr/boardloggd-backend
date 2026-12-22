import { ApiProperty } from '@nestjs/swagger';
import type { Game } from '../../game/Game.js';
import { MappedGame } from '../bgg.service.js';

export class BGGDetailsDTO {
  @ApiProperty({ format: 'uuid' })
  bggId: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: String, nullable: true })
  imageUrl: string | null;

  @ApiProperty()
  minPlayerCount: number;

  @ApiProperty()
  maxPlayerCount: number;

  @ApiProperty()
  rating: number;

  static fromEntity(game: MappedGame): BGGDetailsDTO {
    const dto = new BGGDetailsDTO();
    dto.bggId = game.bggId;
    dto.name = game.name;
    dto.imageUrl = game.imageUrl;
    dto.minPlayerCount = game.minPlayerCount;
    dto.maxPlayerCount = game.maxPlayerCount;
    dto.rating = game.rating;
    return dto;
  }
}
