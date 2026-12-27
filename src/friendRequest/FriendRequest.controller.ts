import { ApiBearerAuth, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { FriendRequestService } from './FriendRequest.service.js';
import { UserDecorator } from '../utils/user.decorator.js';
import { User } from '../user/User.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { OkDTO } from '../serverDTO/OkDTO.js';
import { GetFriendRequestDTO } from './DTO/GetFriendRequestDTO.js';
import { GetFriendUserDataDTO } from '../user/DTO/GetFriendUserDataDTO.js';

@ApiTags('friends')
@Controller('friends')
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

  @ApiResponse({
    type: OkDTO,
    description: 'Accepts a friend request',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Friend request not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User is not the recipient of the friend request',
  })
  @ApiParam({
    name: 'friendRequestId',
    description: 'ID of the friend request',
    type: Number,
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Patch('/:friendRequestId')
  async acceptFriendRequest(
    @Param('friendRequestId', ParseIntPipe) friendRequestId: number,
    @UserDecorator() user: User,
  ): Promise<OkDTO> {
    await this.friendRequestService.accept(user, friendRequestId);

    return new OkDTO(true, 'friend request accepted successfully');
  }

  @ApiResponse({
    type: OkDTO,
    description: 'Denies a friend request',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Friend request not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User is not the recipient of the friend request',
  })
  @ApiParam({
    name: 'friendRequestId',
    description: 'ID of the friend request',
    type: Number,
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Delete('/:friendRequestId')
  async denyFriendRequest(
    @Param('friendRequestId', ParseIntPipe) friendRequestId: number,
    @UserDecorator() user: User,
  ): Promise<OkDTO> {
    await this.friendRequestService.deny(user, friendRequestId);

    return new OkDTO(true, 'friend request denied successfully');
  }

  @ApiResponse({
    type: OkDTO,
    description: 'Removes a friendship',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'You are not friends with that user',
  })
  @ApiParam({
    name: 'friendUserId',
    description: 'ID of the user you are friends with',
    type: String,
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Delete('/unfriend/:friendUserId')
  async removeFriendship(
    @Param('friendUserId', ParseUUIDPipe) friendUserId: string,
    @UserDecorator() user: User,
  ): Promise<OkDTO> {
    await this.friendRequestService.remove(user, friendUserId);

    return new OkDTO(true, 'friendship removed');
  }

  @ApiResponse({
    type: GetFriendUserDataDTO,
    isArray: true,
    description: 'Gets all users you are friends with',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'You need to be logged in to view your friends',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Get()
  async getFriends(
    @UserDecorator() user: User,
  ): Promise<GetFriendUserDataDTO[]> {
    return await this.friendRequestService.view(user);
  }

  @ApiResponse({
    type: GetFriendRequestDTO,
    isArray: true,
    description: 'Gets user data for all outgoing friend requests',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'You need to be logged in to view outgoing friend requests',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Get('/requests/outgoing')
  async getOutgoingFriendRequests(
    @UserDecorator() user: User,
  ): Promise<GetFriendRequestDTO[]> {
    return await this.friendRequestService.getOutgoing(user);
  }

  @ApiResponse({
    type: GetFriendRequestDTO,
    isArray: true,
    description: 'Gets user data for all incoming friend requests',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'You need to be logged in to view incoming friend requests',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Get('/requests/outgoing')
  async getIncomingFriendRequests(
    @UserDecorator() user: User,
  ): Promise<GetFriendRequestDTO[]> {
    return await this.friendRequestService.getIncoming(user);
  }
}
