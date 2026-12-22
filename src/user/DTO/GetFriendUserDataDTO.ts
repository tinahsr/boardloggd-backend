import { ApiProperty } from '@nestjs/swagger';
import { User } from '../User.js';

export class GetFriendUserDataDTO {
  @ApiProperty({ description: 'The ID of the user', example: '2' })
  id: string;

  @ApiProperty({ description: 'The username of the user', example: 'linaek' })
  username: string;

  @ApiProperty({
    description: 'the profile picture of the user',
    example: 'empty.png',
  })
  profilePicture: string | null;

  static fromEntity(user: User): GetFriendUserDataDTO {
    const dto = new GetFriendUserDataDTO();
    dto.id = user.id;
    dto.username = user.username;
    dto.profilePicture = user.imageUrl;
    return dto;
  }
}
