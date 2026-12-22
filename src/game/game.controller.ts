import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { GameDTO } from './DTO/GameDTO.js';
import { GameService } from './game.service.js';

@Controller('games')
export class GameController {
  constructor(private readonly gameService: GameService) {}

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

  @Get('playercount/:count')
  @ApiResponse({ type: GameDTO, isArray: true })
  async findByPlayerCount(@Param('count') playerCount: string): Promise<GameDTO[]> {
    const games = await this.gameService.findByPlayerCount(playerCount);
    return games.map(GameDTO.fromEntity);
  }

  @Get(':id')
  @ApiResponse({ type: GameDTO })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<GameDTO> {
    return GameDTO.fromEntity(await this.gameService.findById(id));
  }
}
