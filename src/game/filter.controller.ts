import { Controller, Get } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { GenreDTO } from './DTO/GenreDTO.js';
import { TagDTO } from './DTO/TagDTO.js';
import { FilterService } from './filter.service.js';

@Controller('filters')
export class FilterController {
  constructor(private readonly filterService: FilterService) {}

  @Get('tags')
  @ApiResponse({ type: TagDTO, isArray: true })
  async findTags(): Promise<TagDTO[]> {
    const tags = await this.filterService.findTags();
    return tags.map(TagDTO.fromEntity);
  }

  @Get('genres')
  @ApiResponse({ type: GenreDTO, isArray: true })
  async findGenres(): Promise<GenreDTO[]> {
    const genres = await this.filterService.findGenres();
    return genres.map(GenreDTO.fromEntity);
  }
}
