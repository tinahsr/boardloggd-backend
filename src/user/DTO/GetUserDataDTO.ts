import { ApiProperty } from '@nestjs/swagger';
import { User } from '../User.js';

export class GetUserDataDTO {
  @ApiProperty({ description: 'The ID of the user', example: '2' })
  id: string;

  @ApiProperty({ description: 'The first name of the user', example: 'Lina' })
  firstName: string;

  @ApiProperty({ description: 'The last name of the user', example: 'Erik' })
  lastName: string;

  @ApiProperty({ description: 'The username of the user', example: 'linaek' })
  username: string;

  @ApiProperty({
    description: 'the profile description',
    example: 'Ich bin ein fauler Gauner ',
  })
  profileText: string | null;

  @ApiProperty({
    description: 'the profile picture of the user',
    example: 'empty.png',
  })
  profilePicture: string | null;

  static fromEntity(user: User): GetUserDataDTO {
    const dto = new GetUserDataDTO();
    dto.id = user.id;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.username = user.username;
    dto.profileText = user.profileText;
    dto.profilePicture = user.imageUrl;
    return dto;
  }
}
