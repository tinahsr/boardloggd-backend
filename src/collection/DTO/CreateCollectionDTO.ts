import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { collectionType } from '../Collection.js';

export class CreateCollectionDTO {
  @ApiProperty({ description: 'The collection name', example: 'Favorites' })
  @IsString()
  @Matches(/\S/, { message: 'Collection name cannot contain only whitespace' })
  @MaxLength(100, {
    message: 'Collection name must not exceed 100 characters',
  })
  name: string;

  @ApiProperty({ enum: collectionType, enumName: 'CollectionType' })
  @IsEnum(collectionType)
  collectionType: collectionType;

  @ApiProperty({
    description: 'Maximum number of games, or null for unlimited',
    type: Number,
    nullable: true,
    required: false,
  })
  @IsOptional() // both undefined and null
  @IsInt()
  @Min(1)
  maxEntries?: number | null;
}
