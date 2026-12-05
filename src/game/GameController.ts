import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { Game } from './Game.js';
import { GameService } from './GameService.js';

@Controller('games')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Get('bgg/:bggId')
  findByBGGId(@Param('bggId') bggId: string): Promise<Game> {
    return this.gameService.findByBGGId(bggId);
  }

  @Get('tag/:tag')
  findByTag(@Param('tag') tag: string): Promise<Game[]> {
    return this.gameService.findByTag(tag);
  }

  @Get('genre/:genre')
  findByGenre(@Param('genre') genre: string): Promise<Game[]> {
    return this.gameService.findByGenre(genre);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Game> {
    return this.gameService.findById(id);
  }
}
