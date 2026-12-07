import { Controller, Get } from '@nestjs/common';
import { Genre } from './Genre.js';
import { Tag } from './Tag.js';
import { FilterService } from './FilterService.js';

@Controller('filters')
export class FilterController {
  constructor(private readonly filterService: FilterService) {}

  @Get('tags')
  findTags(): Promise<Tag[]> {
    return this.filterService.findTags();
  }

  @Get('genres')
  findGenres(): Promise<Genre[]> {
    return this.filterService.findGenres();
  }
}
