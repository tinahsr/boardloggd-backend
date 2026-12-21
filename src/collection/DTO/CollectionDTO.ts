import { ApiProperty } from '@nestjs/swagger';
import { Collection, collectionType } from '../Collection.js';
import { GameDTO } from '../../game/DTO/GameDTO.js';

export class CollectionDTO {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: collectionType, enumName: 'CollectionType' })
  collectionType: collectionType;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: Number, nullable: true })
  maxEntries: number | null;

  @ApiProperty({ type: () => GameDTO, isArray: true })
  games: GameDTO[];

  static fromEntity(collection: Collection): CollectionDTO {
    const dto = new CollectionDTO();
    dto.id = collection.id;
    dto.collectionType = collection.collectionType;
    dto.name = collection.name;
    dto.maxEntries = collection.maxEntries;
    dto.games = collection.games.map((game) => GameDTO.fromEntity(game));
    return dto;
  }
}
