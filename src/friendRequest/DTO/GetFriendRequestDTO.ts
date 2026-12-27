import { ApiProperty } from '@nestjs/swagger';
import { GetFriendUserDataDTO } from '../../user/DTO/GetFriendUserDataDTO.js';

export class GetFriendRequestDTO {
  @ApiProperty({ description: 'The ID of the friend request' })
  id: number;

  @ApiProperty({ description: 'The date of the friend request' })
  timestamp: string;

  @ApiProperty({
    description: 'The other user involved in the friend request',
    type: GetFriendUserDataDTO,
  })
  user: GetFriendUserDataDTO;
}
