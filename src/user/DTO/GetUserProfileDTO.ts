import { ApiProperty } from '@nestjs/swagger';
import { User } from '../User.js';
import { CollectionSummaryDTO } from '../../collection/DTO/CollectionSummaryDTO.js';

export class GetUserProfileDTO {
  @ApiProperty({ description: 'the ID of the user', example: '2' })
  id: string;

  @ApiProperty({
    description: 'checks if current user is the one visiting the profile',
    example: false,
  })
  isUser: boolean;

  @ApiProperty({ description: 'the first name of the user', example: 'Lina' })
  firstName: string;

  @ApiProperty({ description: 'the username of the user', example: 'linaek' })
  username: string;

  @ApiProperty({
    description: 'the profile picture of the user',
    example: 'empty.png',
  })
  profilePicture: string | null;

  @ApiProperty({
    description: 'the profile description',
    example: 'Ich bin ein fauler Gauner ',
  })
  profileText: string | null;

  @ApiProperty({ type: () => CollectionSummaryDTO, isArray: true })
  collections: CollectionSummaryDTO[];

  static fromEntity(user: User, isUser: boolean): GetUserProfileDTO {
    const dto = new GetUserProfileDTO();
    dto.id = user.id;
    dto.isUser = isUser;
    dto.firstName = user.firstName;
    dto.username = user.username;
    dto.profilePicture = user.imageUrl;
    dto.profileText = user.profileText;
    dto.collections = (user.collections ?? []).map((collection) =>
      CollectionSummaryDTO.fromEntity(collection),
    );
    return dto;
  }
}
