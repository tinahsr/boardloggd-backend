import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

export class UpdateCollectionDTO {
  @ApiPropertyOptional({ description: 'The collection name' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/\S/, { message: 'Collection name cannot contain only whitespace' })
  @MaxLength(100, {
    message: 'Collection name must not exceed 100 characters',
  })
  name?: string;
}
