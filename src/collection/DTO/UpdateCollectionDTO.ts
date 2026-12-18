import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { collectionType } from '../Collection.js';

export class UpdateCollectionDTO {
  @ApiPropertyOptional({ description: 'The collection name' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/\S/, { message: 'Collection name cannot contain only whitespace' })
  @MaxLength(100, {
    message: 'Collection name must not exceed 100 characters',
  })
  name?: string;

  @ApiPropertyOptional({ enum: collectionType, enumName: 'CollectionType' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(collectionType)
  collectionType?: collectionType;

  @ApiPropertyOptional({
    description: 'Maximum number of games, or null for unlimited',
    type: Number,
    nullable: true,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxEntries?: number | null;
}
