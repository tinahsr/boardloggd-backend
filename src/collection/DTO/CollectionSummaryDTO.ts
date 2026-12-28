import { ApiProperty } from '@nestjs/swagger';
import { Collection, collectionType } from '../Collection.js';

// Slim version of CollectionDTO, e.g. for the user profile
export class CollectionSummaryDTO {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: collectionType, enumName: 'CollectionType' })
  collectionType: collectionType;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'Number of games in the collection' })
  gameCount: number;

  static fromEntity(collection: Collection): CollectionSummaryDTO {
    const dto = new CollectionSummaryDTO();
    dto.id = collection.id;
    dto.collectionType = collection.collectionType;
    dto.name = collection.name;
    dto.gameCount = collection.gameIds?.length ?? 0;
    return dto;
  }
}
