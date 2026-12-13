import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';

import { FriendRequestService } from './FriendRequest.service.js';
import { CreateFriendRequestDTO } from './DTO/createFriendRequestDTO.js';
import { UserDecorator } from '../utils/user.decorator.js';
import { User } from '../user/User.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { OkDTO } from '../serverDTO/OkDTO.js';

@ApiTags('friend requests')
@Controller('friend-requests')
export class FriendRequestController {
  constructor(
    public readonly friendRequestService: FriendRequestService,
  ) {}

  @ApiResponse({
    type: OkDTO,
    description: 'Creates a friend request',
    status: HttpStatus.CREATED,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot send a friend request to yourself',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Requested user does not exist',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Already friends or friend request already exists',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async createFriendRequest(
    @Body() body: CreateFriendRequestDTO,
    @UserDecorator() user: User,
  ): Promise<OkDTO> {
    await this.friendRequestService.create(user, body);

    return new OkDTO(true, 'friend request was created successfully');
  }
}
