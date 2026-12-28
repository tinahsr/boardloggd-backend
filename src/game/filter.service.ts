import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Genre } from './Genre.js';
import { Tag } from './Tag.js';

@Injectable()
export class FilterService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
    @InjectRepository(Genre)
    private readonly genreRepository: Repository<Genre>,
  ) {}

  findTags(): Promise<Tag[]> {
    return this.tagRepository.find({
      select: { id: true, name: true },
      order: { name: 'ASC' },
    });
  }

  findGenres(): Promise<Genre[]> {
    return this.genreRepository.find({
      select: { id: true, name: true },
      order: { name: 'ASC' },
    });
  }
}
