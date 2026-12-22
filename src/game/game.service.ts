import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, LessThan, MoreThan } from 'typeorm';
import { Game } from './Game.js';
import { Genre } from './Genre.js';
import { Tag } from './Tag.js';
import { BggService, MappedGame } from '../BGG/bgg.service.js';

@Injectable()
export class GameService {
  private readonly relations = { genres: true, tags: true } as const;

  constructor(
    @InjectRepository(Game)
    private readonly gameRepository: Repository<Game>,
    @InjectRepository(Genre)
    private readonly genreRepository: Repository<Genre>,
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
    private readonly bggService: BggService,
  ) {}

  async findById(id: string): Promise<Game> {
    const game = await this.gameRepository.findOne({
      where: { id },
      relations: this.relations,
    });

    if (!game) {
      throw new NotFoundException(`Game with id "${id}" was not found`);
    }

    return game;
  }


  async findByBggId(bggId: string): Promise<Game> {
    const game = await this.gameRepository.findOne({
      where: { bggId },
      relations: this.relations,
    });
    if (game) return game;

    const [mappedGames] = await this.bggService.getGames([Number(bggId)]);

    if (!mappedGames) {
      throw new NotFoundException(`Game with bggId "${bggId}" was not found`);
    }

    return this.createGame(mappedGames);
  }

  private async createGame(game: MappedGame): Promise<Game> {
    const newGame = this.gameRepository.create({
      ...game,
      genres: await this.findOrCreateGenres(game.genres),
      tags: await this.findOrCreateTags(game.tags),
    });

    return this.gameRepository.save(newGame);
  }

  private async findOrCreateGenres(names: string[]): Promise<Genre[]> {
    const found = await this.genreRepository.findBy({ name: In(names) });
    const byName = new Map(found.map((genre) => [genre.name, genre]));

    return [...new Set(names)].map(
      (name) => byName.get(name) ?? this.genreRepository.create({ name }),
    );
  }

  private async findOrCreateTags(names: string[]): Promise<Tag[]> {
    const found = await this.tagRepository.findBy({ name: In(names) });
    const byName = new Map(found.map((tag) => [tag.name, tag]));

    return [...new Set(names)].map(
      (name) => byName.get(name) ?? this.tagRepository.create({ name }),
    );
  }

  async findByTag(tag: string): Promise<Game[]> {
    const matches = await this.gameRepository.find({
      where: { tags: { name: tag } },
      select: { id: true },
    });

    return this.findManyByIds(matches.map((game) => game.id));
  }

  async findByGenre(genre: string): Promise<Game[]> {
    const matches = await this.gameRepository.find({
      where: { genres: { name: genre } },
      select: { id: true },
    });

    return this.findManyByIds(matches.map((game) => game.id));
  }

  async findByPlayerCount(playerCount: string): Promise<Game[]> {
    const count = Number(playerCount);

    const matches = await this.gameRepository.find({
      where: {
        minPlayerCount: LessThan(count),
        maxPlayerCount: MoreThan(count),
      },
      select: {
        id: true,
      },
    });

    return this.findManyByIds(matches.map((game) => game.id));
  }

  private async findManyByIds(ids: string[]): Promise<Game[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.gameRepository.find({
      where: { id: In(ids) },
      relations: this.relations,
    });
  }
}
