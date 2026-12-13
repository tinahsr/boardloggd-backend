import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { FriendRequest } from './FriendRequest.js';
import { User } from '../user/User.js';
import { CreateFriendRequestDTO } from './DTO/createFriendRequestDTO.js';

@Injectable()
export class FriendRequestService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async create(
    requestingUser: User,
    body: CreateFriendRequestDTO,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      // Prevent users from sending requests to themselves.
      if (requestingUser.id === body.userId) {
        throw new BadRequestException(
          'You cannot send a friend request to yourself',
        );
      }

      // Find the recipient.
      const requestedUser = await manager.findOneBy(User, {
        id: body.userId,
      });

      if (!requestedUser) {
        throw new NotFoundException('User not found');
      }

      // Check whether the users are already friends.
      const existingFriendship = await manager
        .createQueryBuilder(User, 'user')
        .innerJoin('user.friends', 'friend')
        .where(
          'user.id = :requestingId AND friend.id = :requestedId',
          {
            requestingId: requestingUser.id,
            requestedId: requestedUser.id,
          },
        )
        .getCount();

      if (existingFriendship > 0) {
        throw new ConflictException('You are already friends with that user');
      }

      // Prevent duplicate pending requests.
      const existingRequest = await manager.findOne(FriendRequest, {
        where: {
          requestingUser: { id: requestingUser.id },
          requestedUser: { id: requestedUser.id },
        },
      });

      if (existingRequest) {
        throw new ConflictException('Friend request to that user already exists');
      }

      // Create and persist the friend request.
      const request = manager.create(FriendRequest, {
        requestingUser,
        requestedUser,
      });

      await manager.save(FriendRequest, request);
    });
  }
}
