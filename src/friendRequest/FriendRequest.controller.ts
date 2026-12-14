import { ApiBearerAuth, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';

import { FriendRequestService } from './FriendRequest.service.js';
import { UserDecorator } from '../utils/user.decorator.js';
import { User } from '../user/User.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { OkDTO } from '../serverDTO/OkDTO.js';

@ApiTags('friend requests')
@Controller('friend-requests')
export class FriendRequestController {
  constructor(public readonly friendRequestService: FriendRequestService) {}

  @ApiResponse({
    type: OkDTO,
    description: 'Creates a friend request',
    status: HttpStatus.CREATED,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'Invalid user UUID or attempting to send a friend request to yourself',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Requested user does not exist',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Already friends or friend request already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Missing or invalid access token',
  })
  @ApiParam({
    name: 'userId',
    description: 'UUID of the user receiving the friend request',
    type: String,
    format: 'uuid',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @Post('/:userId')
  async createFriendRequest(
    @Param('userId', new ParseUUIDPipe()) userId: string,
    @UserDecorator() user: User,
  ): Promise<OkDTO> {
    await this.friendRequestService.create(user, userId);

    return new OkDTO(true, 'friend request was created successfully');
  }
}
