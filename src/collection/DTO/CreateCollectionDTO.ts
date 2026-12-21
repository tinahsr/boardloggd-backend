import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength } from 'class-validator';

// Only the name is user input. collectionType is alawys CUSTOM

export class CreateCollectionDTO {
  @ApiProperty({ description: 'The collection name', example: 'Backlog' })
  @IsString()
  @Matches(/\S/, { message: 'Collection name cannot contain only whitespace' })
  @MaxLength(100, {
    message: 'Collection name must not exceed 100 characters',
  })
  name: string;
}
