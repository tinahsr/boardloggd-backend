import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Game } from './Game.js';

@Injectable()
export class GameService {
  private readonly relations = { genres: true, tags: true } as const;

  constructor(
    @InjectRepository(Game)
    private readonly gameRepository: Repository<Game>,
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

  async findByBGGId(bggId: string): Promise<Game> {
    const game = await this.gameRepository.findOne({
      where: { BGGId: bggId },
      relations: this.relations,
    });

    if (!game) {
      throw new NotFoundException(`Game with BGGId "${bggId}" was not found`);
    }

    return game;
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
