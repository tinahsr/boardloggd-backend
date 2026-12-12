import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class UpdateProfileDTO {
  @ApiProperty({
    description: 'The profile description',
    example: 'Ich bin ein fauler Gauner',
    nullable: true,
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000, {
    message: 'Profile description must not exceed 2000 characters',
  })
  profileText?: string;

  @ApiProperty({
    description: 'The first name of the user',
    example: 'Lina',
  })
  @IsString()
  @IsOptional()
  @Matches(/\S/, { message: 'First name cannot contain only whitespace' })
  @MaxLength(50, { message: 'First name must not exceed 50 characters' })
  firstName?: string;

  @ApiProperty({
    description: 'The last name of the user',
    example: 'Erik',
  })
  @IsString()
  @IsOptional()
  @Matches(/\S/, { message: 'Last name cannot contain only whitespace' })
  @MaxLength(50, { message: 'Last name must not exceed 50 characters' })
  lastName?: string;

  @ApiProperty({
    description: 'The username of the user',
    example: 'linaek',
  })
  @IsString()
  @IsOptional()
  @Matches(/\S/, { message: 'Username cannot contain only whitespace' })
  @MaxLength(20, { message: 'Username must not exceed 20 characters' })
  username?: string;
}
