import { ApiParam, ApiResponse } from '@nestjs/swagger';
import { BGGGameDTO } from './DTO/BGGGameDTO.js';
import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseArrayPipe,
  Query,
} from '@nestjs/common';
import { BggService } from './bgg.service.js';
import { BGGDetailsDTO } from './DTO/BGGDetailsDTO.js';

@Controller('BGG')
export class BGGController {
  constructor(private readonly bggService: BggService) {}

  @ApiResponse({
    type: BGGGameDTO,
    isArray: true,
    description: 'gets games from the BGG Api using the name',
  })
  @Get()
  async search(@Query('name') name?: string) {
    if (!name?.trim()) {
      throw new BadRequestException('title is missing');
    }
    return this.bggService.searchGames(name.trim());
  }

  @Get('details')
  @ApiResponse({
    status: 200,
    type: BGGDetailsDTO,
    isArray: true,
    description: 'searches games by name and returns their details',
  })
  async searchDetails(@Query('name') name?: string) {
    if (!name?.trim()) {
      throw new BadRequestException('title is missing');
    }
    const games = await this.bggService.searchGameDetails(name.trim());
    return games.map(BGGDetailsDTO.fromEntity);
  }

  @Get(':bggIds')
  @ApiParam({ name: 'bggIds', type: String, example: '13,822,30549' })
  @ApiResponse({
    status: 200,
    type: BGGDetailsDTO,
    isArray: true,
    description: 'gets games from the BGG Api using IDs',
  })
  async findInBGGAPIs(
    @Param('bggIds', new ParseArrayPipe({ items: Number, separator: ',' }))
    bggIds: number[],
  ) {
    const games = await this.bggService.getGames(bggIds);
    return games.map(BGGDetailsDTO.fromEntity);
  }
}
