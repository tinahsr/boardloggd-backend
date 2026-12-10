import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { GameDTO } from './DTO/GameDTO.js';
import { GameService } from './GameService.js';

@Controller('games')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Get('bgg/:bggId')
  @ApiResponse({ type: GameDTO })
  findByBggId(@Param('bggId') bggId: string): Promise<GameDTO> {
    return this.gameService.findByBggId(bggId);
  }

  @Get('tag/:tag')
  @ApiResponse({ type: GameDTO, isArray: true })
  findByTag(@Param('tag') tag: string): Promise<GameDTO[]> {
    return this.gameService.findByTag(tag);
  }

  @Get('genre/:genre')
  @ApiResponse({ type: GameDTO, isArray: true })
  findByGenre(@Param('genre') genre: string): Promise<GameDTO[]> {
    return this.gameService.findByGenre(genre);
  }

  @Get(':id')
  @ApiResponse({ type: GameDTO })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<GameDTO> {
    return this.gameService.findById(id);
  }
}
