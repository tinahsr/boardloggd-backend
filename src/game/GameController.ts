import {BadRequestException, Controller, Get, Param, ParseUUIDPipe, Query} from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { GameDTO } from './DTO/GameDTO.js';
import { GameService } from './GameService.js';
import {BggService} from "./BGGService.js";

@Controller('games')
export class GameController {
  constructor(private readonly gameService: GameService, private readonly bggService: BggService) {}

  @Get('bgg/:bggId')
  @ApiResponse({ type: GameDTO })
  async findByBggId(@Param('bggId') bggId: string): Promise<GameDTO> {
    return GameDTO.fromEntity(await this.gameService.findByBggId(bggId));
  }

  @Get('tag/:tag')
  @ApiResponse({ type: GameDTO, isArray: true })
  async findByTag(@Param('tag') tag: string): Promise<GameDTO[]> {
    const games = await this.gameService.findByTag(tag);
    return games.map(GameDTO.fromEntity);
  }

  @Get('genre/:genre')
  @ApiResponse({ type: GameDTO, isArray: true })
  async findByGenre(@Param('genre') genre: string): Promise<GameDTO[]> {
    const games = await this.gameService.findByGenre(genre);
    return games.map(GameDTO.fromEntity);
  }

  // Testing Stuff
  @Get("search")
  async search(
      @Query("title") title?: string,
  ) {
    if (!title?.trim()) {
      throw new BadRequestException("title is missing");
    }
    return this.bggService.searchGamesRaw(title.trim());
  }

  @Get('search/:bggId')
  @ApiResponse({ type: GameDTO })
  async findInBGGAPI(@Param('bggId') bggId: number)  {
    return this.bggService.getGameRaw(bggId);
  }

  @Get(':id')
  @ApiResponse({ type: GameDTO })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<GameDTO> {
    return GameDTO.fromEntity(await this.gameService.findById(id));
  }
}
