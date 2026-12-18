import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Game } from '../game/Game.js';
import { User } from '../user/User.js';
import { Collection, collectionType } from './Collection.js';

const SINGLETON_TYPES: readonly collectionType[] = [
  collectionType.FAVORITE_GAMES,
  collectionType.OWNED_GAMES,
];

@Injectable()
export class CollectionService {
  private readonly relations = {
    games: { genres: true, tags: true },
  } as const;

  constructor(
    @InjectRepository(Collection)
    private readonly collectionRepository: Repository<Collection>,
    @InjectRepository(Game)
    private readonly gameRepository: Repository<Game>,
  ) {}

  async findAll(user: User): Promise<Collection[]> {
    return this.collectionRepository.find({
      where: { user: { id: user.id } },
      relations: this.relations,
      order: { name: 'ASC' },
    });
  }

  async findById(id: string, user: User): Promise<Collection> {
    const collection = await this.collectionRepository.findOne({
      where: { id, user: { id: user.id } },
      relations: this.relations,
    });

    if (!collection) {
      throw new NotFoundException(`Collection with id "${id}" was not found`);
    }

    return collection;
  }

  async create(
    user: User,
    name: string,
    type: collectionType,
    maxEntries: number | null = null,
  ): Promise<Collection> {
    this.validateMaxEntries(maxEntries);
    await this.ensureTypeIsAvailable(user, type);

    const collection = this.collectionRepository.create({
      name: name.trim(),
      collectionType: type,
      maxEntries,
      user,
      games: [],
    });

    return this.collectionRepository.save(collection);
  }

  async update(
    id: string,
    user: User,
    updates: {
      name?: string;
      collectionType?: collectionType;
      maxEntries?: number | null;
    },
  ): Promise<Collection> {
    const collection = await this.findById(id, user);
    const type = updates.collectionType ?? collection.collectionType;
    const maxEntries =
      updates.maxEntries !== undefined
        ? updates.maxEntries
        : collection.maxEntries;

    this.validateMaxEntries(maxEntries);

    if (maxEntries !== null && collection.games.length > maxEntries) {
      throw new BadRequestException(
        `Collection already contains ${collection.games.length} games, which exceeds the new maximum of ${maxEntries}`,
      );
    }

    if (type !== collection.collectionType) {
      await this.ensureTypeIsAvailable(user, type, collection.id);
    }

    if (updates.name !== undefined) {
      collection.name = updates.name.trim();
    }
    collection.collectionType = type;
    collection.maxEntries = maxEntries;

    return this.collectionRepository.save(collection);
  }

  async delete(id: string, user: User): Promise<void> {
    const collection = await this.findById(id, user);
    await this.collectionRepository.remove(collection);
  }

  async addGame(id: string, gameId: string, user: User): Promise<Collection> {
    const collection = await this.findById(id, user);

    if (collection.games.some((entry) => entry.id === gameId)) {
      return collection;
    }

    if (!(await this.gameRepository.exists({ where: { id: gameId } }))) {
      throw new NotFoundException(`Game with id "${gameId}" was not found`);
    }

    if (
      collection.maxEntries !== null &&
      collection.games.length >= collection.maxEntries
    ) {
      throw new BadRequestException(
        `Collection has reached its maximum of ${collection.maxEntries} entries`,
      );
    }

    await this.collectionRepository
      .createQueryBuilder()
      .relation(Collection, 'games')
      .of(collection.id)
      .add(gameId);

    return this.findById(id, user);
  }

  async removeGame(
    id: string,
    gameId: string,
    user: User,
  ): Promise<Collection> {
    const collection = await this.findById(id, user);

    if (!collection.games.some((entry) => entry.id === gameId)) {
      return collection;
    }

    await this.collectionRepository
      .createQueryBuilder()
      .relation(Collection, 'games')
      .of(collection.id)
      .remove(gameId);

    return this.findById(id, user);
  }

  private validateMaxEntries(maxEntries: number | null): void {
    if (
      maxEntries !== null &&
      (!Number.isInteger(maxEntries) || maxEntries < 1)
    ) {
      throw new BadRequestException(
        'Maximum entries must be a positive integer or null',
      );
    }
  }

  private async ensureTypeIsAvailable(
    user: User,
    type: collectionType,
    excludeId?: string,
  ): Promise<void> {
    if (!SINGLETON_TYPES.includes(type)) {
      return;
    }

    const exists = await this.collectionRepository.exists({
      where: {
        user: { id: user.id },
        collectionType: type,
        ...(excludeId ? { id: Not(excludeId) } : {}),
      },
    });

    if (exists) {
      throw new ConflictException(
        `You already have a collection of type ${type}`,
      );
    }
  }
}
