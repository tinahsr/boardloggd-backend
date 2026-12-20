import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Not, Repository } from 'typeorm';
import { Game } from '../game/Game.js';
import { User } from '../user/User.js';
import { Collection, collectionType } from './Collection.js';

// System collections every user gets
const DEFAULT_COLLECTIONS = [
  { collectionType: collectionType.FAVORITE_GAMES, name: 'Favorites' },
  { collectionType: collectionType.OWNED_GAMES, name: 'Owned games' },
] as const;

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

  async create(user: User, name: string): Promise<Collection> {
    const cleanName = name.trim();
    await this.ensureNameIsAvailable(user, cleanName);

    const collection = this.collectionRepository.create({
      name: cleanName,
      collectionType: collectionType.CUSTOM,
      maxEntries: null,
      user,
      games: [],
    });

    return this.collectionRepository.save(collection);
  }

  async createDefaultCollections(
    user: User,
    manager?: EntityManager,
  ): Promise<Collection[]> {
    const repository = manager
      ? manager.getRepository(Collection)
      : this.collectionRepository;

    const defaults = DEFAULT_COLLECTIONS.map(({ collectionType, name }) =>
      repository.create({
        collectionType,
        name,
        maxEntries: null,
        user,
        games: [],
      }),
    );

    return repository.save(defaults);
  }

  async update(
    id: string,
    user: User,
    updates: { name?: string },
  ): Promise<Collection> {
    const collection = await this.findById(id, user);
    this.assertIsCustom(collection, 'renamed');

    const newName = updates.name?.trim();
    const nameIsChanging = newName !== undefined && newName !== collection.name;

    if (!nameIsChanging) {
      return collection;
    }

    await this.ensureNameIsAvailable(user, newName, collection.id);
    collection.name = newName;
    return this.collectionRepository.save(collection);
  }

  async delete(id: string, user: User): Promise<void> {
    const collection = await this.findById(id, user);
    this.assertIsCustom(collection, 'deleted');
    await this.collectionRepository.remove(collection);
  }

  async addGame(id: string, gameId: string, user: User): Promise<Collection> {
    const collection = await this.findById(id, user);

    if (this.containsGame(collection, gameId)) {
      return collection;
    }

    await this.assertGameExists(gameId);
    this.assertHasRoom(collection);

    await this.gamesRelation(collection.id).add(gameId);
    return this.findById(id, user);
  }

  async removeGame(
    id: string,
    gameId: string,
    user: User,
  ): Promise<Collection> {
    const collection = await this.findById(id, user);

    if (!this.containsGame(collection, gameId)) {
      return collection;
    }

    await this.gamesRelation(collection.id).remove(gameId);
    return this.findById(id, user);
  }

  /* Helpers */

  private gamesRelation(collectionId: string) {
    return this.collectionRepository
      .createQueryBuilder()
      .relation(Collection, 'games')
      .of(collectionId);
  }

  private containsGame(collection: Collection, gameId: string): boolean {
    return collection.games.some((game) => game.id === gameId);
  }

  private async assertGameExists(gameId: string): Promise<void> {
    const exists = await this.gameRepository.exists({ where: { id: gameId } });

    if (!exists) {
      throw new NotFoundException(`Game with id "${gameId}" was not found`);
    }
  }

  private assertHasRoom(collection: Collection): void {
    const { maxEntries, games } = collection;

    if (maxEntries !== null && games.length >= maxEntries) {
      throw new BadRequestException(
        `Collection has reached its maximum of ${maxEntries} entries`,
      );
    }
  }

  private assertIsCustom(
    collection: Collection,
    action: 'renamed' | 'deleted',
  ): void {
    if (collection.collectionType !== collectionType.CUSTOM) {
      throw new BadRequestException(
        `The ${collection.collectionType} collection cannot be ${action}`,
      );
    }
  }

  private async ensureNameIsAvailable(
    user: User,
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const sameNameOfUser = { user: { id: user.id }, name };
    const where = excludeId
      ? { ...sameNameOfUser, id: Not(excludeId) }
      : sameNameOfUser;

    if (await this.collectionRepository.exists({ where })) {
      throw new ConflictException(
        `You already have a collection named "${name}"`,
      );
    }
  }
}
