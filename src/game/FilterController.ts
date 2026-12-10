import { Controller, Get } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { GenreDTO } from './DTO/GenreDTO.js';
import { TagDTO } from './DTO/TagDTO.js';
import { FilterService } from './FilterService.js';

@Controller('filters')
export class FilterController {
  constructor(private readonly filterService: FilterService) {}

  @Get('tags')
  @ApiResponse({ type: TagDTO, isArray: true })
  findTags(): Promise<TagDTO[]> {
    return this.filterService.findTags();
  }

  @Get('genres')
  @ApiResponse({ type: GenreDTO, isArray: true })
  findGenres(): Promise<GenreDTO[]> {
    return this.filterService.findGenres();
  }
}
