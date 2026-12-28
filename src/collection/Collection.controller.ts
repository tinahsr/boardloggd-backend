import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard.js';
import { OkDTO } from '../serverDTO/OkDTO.js';
import { UserDecorator } from '../utils/user.decorator.js';
import { User } from '../user/User.js';
import { CollectionService } from './Collection.service.js';
import { CollectionDTO } from './DTO/CollectionDTO.js';
import { CreateCollectionDTO } from './DTO/CreateCollectionDTO.js';
import { UpdateCollectionDTO } from './DTO/UpdateCollectionDTO.js';

@ApiTags('collections')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard)
@Controller('collections')
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) {}

  @Get()
  @ApiResponse({ type: CollectionDTO, isArray: true })
  async findAll(@UserDecorator() user: User): Promise<CollectionDTO[]> {
    const collections = await this.collectionService.findAll(user);
    return collections.map(CollectionDTO.fromEntity);
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ type: CollectionDTO })
  // any logged-in user may read any collection
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CollectionDTO> {
    return CollectionDTO.fromEntity(
      await this.collectionService.findByIdPublic(id),
    );
  }

  @Post()
  @ApiResponse({ type: CollectionDTO, status: HttpStatus.CREATED })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Name already used',
  })
  async create(
    @Body() body: CreateCollectionDTO,
    @UserDecorator() user: User,
  ): Promise<CollectionDTO> {
    const collection = await this.collectionService.create(user, body.name);
    return CollectionDTO.fromEntity(collection);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ type: CollectionDTO })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Name already used',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateCollectionDTO,
    @UserDecorator() user: User,
  ): Promise<CollectionDTO> {
    const collection = await this.collectionService.update(id, user, body);
    return CollectionDTO.fromEntity(collection);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ type: OkDTO })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @UserDecorator() user: User,
  ): Promise<OkDTO> {
    await this.collectionService.delete(id, user);
    return new OkDTO(true, 'collection was deleted successfully');
  }

  @Post(':id/games/:gameId')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiParam({ name: 'gameId', format: 'uuid' })
  @ApiResponse({ type: CollectionDTO })
  async addGame(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('gameId', ParseUUIDPipe) gameId: string,
    @UserDecorator() user: User,
  ): Promise<CollectionDTO> {
    const collection = await this.collectionService.addGame(id, gameId, user);
    return CollectionDTO.fromEntity(collection);
  }

  @Delete(':id/games/:gameId')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiParam({ name: 'gameId', format: 'uuid' })
  @ApiResponse({ type: CollectionDTO })
  async removeGame(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('gameId', ParseUUIDPipe) gameId: string,
    @UserDecorator() user: User,
  ): Promise<CollectionDTO> {
    const collection = await this.collectionService.removeGame(
      id,
      gameId,
      user,
    );
    return CollectionDTO.fromEntity(collection);
  }
}
