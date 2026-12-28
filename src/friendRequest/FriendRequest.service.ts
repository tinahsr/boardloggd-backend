import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { FriendRequest } from './FriendRequest.js';
import { GetFriendRequestDTO } from './DTO/GetFriendRequestDTO.js';
import { GetFriendUserDataDTO } from '../user/DTO/GetFriendUserDataDTO.js';
import { User } from '../user/User.js';

@Injectable()
export class FriendRequestService {
  constructor(private readonly dataSource: DataSource) {}

  async create(requestingUser: User, userId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      // Prevent users from sending requests to themselves.
      if (requestingUser.id === userId) {
        throw new BadRequestException(
          'You cannot send a friend request to yourself',
        );
      }

      // Find the recipient.
      const requestedUser = await manager.findOneBy(User, {
        id: userId,
      });

      if (!requestedUser) {
        throw new NotFoundException('User not found');
      }

      // Check whether the users are already friends.
      const existingFriendship = await manager
        .createQueryBuilder(User, 'user')
        .innerJoin('user.friends', 'friend')
        .where('user.id = :requestingId AND friend.id = :requestedId', {
          requestingId: requestingUser.id,
          requestedId: requestedUser.id,
        })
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
        throw new ConflictException(
          'Friend request to that user already exists',
        );
      }

      // Create and persist the friend request.
      const request = manager.create(FriendRequest, {
        requestingUser,
        requestedUser,
      });

      await manager.save(FriendRequest, request);
    });
  }

  async accept(user: User, friendRequestId: number): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const request = await manager.findOne(FriendRequest, {
        where: { id: friendRequestId },
        relations: {
          requestingUser: true,
          requestedUser: true,
        },
      });

      if (!request) {
        throw new NotFoundException('Friend request not found');
      }

      // Only the requested user may accept the request.
      if (request.requestedUser.id !== user.id) {
        throw new ForbiddenException(
          'You are not allowed to accept this friend request',
        );
      }

      // Create the friendship in both directions.
      await manager
        .createQueryBuilder()
        .relation(User, 'friends')
        .of(request.requestingUser.id)
        .add(request.requestedUser.id);

      await manager
        .createQueryBuilder()
        .relation(User, 'friends')
        .of(request.requestedUser.id)
        .add(request.requestingUser.id);

      // Delete the accepted request.
      await manager.delete(FriendRequest, request.id);
    });
  }

  async deny(user: User, friendRequestId: number): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const request = await manager.findOne(FriendRequest, {
        where: { id: friendRequestId },
        relations: {
          requestedUser: true,
        },
      });

      if (!request) {
        throw new NotFoundException('Friend request not found');
      }

      // Only the requested user may deny the request.
      if (request.requestedUser.id !== user.id) {
        throw new ForbiddenException(
          'You are not allowed to deny this friend request',
        );
      }

      await manager.delete(FriendRequest, request.id);
    });
  }

  async remove(user: User, friendUserId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const friend = await manager.findOneBy(User, {
        id: friendUserId,
      });

      if (!friend) {
        throw new NotFoundException('User not found');
      }

      // Check whether the friendship exists.
      const friendshipExists = await manager
        .createQueryBuilder(User, 'user')
        .innerJoin('user.friends', 'friend')
        .where('user.id = :userId AND friend.id = :friendId', {
          userId: user.id,
          friendId: friend.id,
        })
        .getCount();

      if (friendshipExists === 0) {
        throw new NotFoundException('You are not friends with this user');
      }

      // Remove both directions of the friendship.
      await manager
        .createQueryBuilder()
        .relation(User, 'friends')
        .of(user.id)
        .remove(friend.id);

      await manager
        .createQueryBuilder()
        .relation(User, 'friends')
        .of(friend.id)
        .remove(user.id);
    });
  }

  async view(user: User): Promise<GetFriendUserDataDTO[]> {
    const friends = await this.dataSource
      .getRepository(User)
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.friends', 'friend')
      .where('user.id = :userId', { userId: user.id })
      .andWhere('friend.id != :userId', { userId: user.id })
      .getOne();

    if (!friends) {
      return [];
    }

    return friends.friends.map((friend) =>
      GetFriendUserDataDTO.fromEntity(friend),
    );
  }

  async getIncoming(user: User): Promise<GetFriendRequestDTO[]> {
    const requests = await this.dataSource
      .getRepository(FriendRequest)
      .createQueryBuilder('request')
      .innerJoin('request.requestedUser', 'requestedUser')
      .innerJoinAndSelect('request.requestingUser', 'requestingUser')
      .where('requestedUser.id = :userId', { userId: user.id })
      .orderBy('request.timestamp', 'DESC')
      .getMany();

    return requests.map((request) => {
      const dto = new GetFriendRequestDTO();
      dto.id = request.id;
      dto.timestamp = request.timestamp;
      dto.user = GetFriendUserDataDTO.fromEntity(request.requestingUser);
      return dto;
    });
  }

  async getOutgoing(user: User): Promise<GetFriendRequestDTO[]> {
    const requests = await this.dataSource
      .getRepository(FriendRequest)
      .createQueryBuilder('request')
      .innerJoin('request.requestingUser', 'requestingUser')
      .innerJoinAndSelect('request.requestedUser', 'requestedUser')
      .where('requestingUser.id = :userId', { userId: user.id })
      .orderBy('request.timestamp', 'DESC')
      .getMany();

    return requests.map((request) => {
      const dto = new GetFriendRequestDTO();
      dto.id = request.id;
      dto.timestamp = request.timestamp;
      dto.user = GetFriendUserDataDTO.fromEntity(request.requestedUser);
      return dto;
    });
  }
}
