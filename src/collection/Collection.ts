import {
  Column,
  Entity,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../user/User.js';
import { Game } from '../game/Game.js';

export enum collectionType {
  FAVORITE_GAMES = 'FAVORITE_GAMES',
  LIKED_GAMES = 'LIKED_GAMES',
  CUSTOM = 'CUSTOM',
}
@Entity()
export class Collection {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  collectionType: collectionType;

  @ManyToOne(() => User)
  user: User;

  @ManyToMany(() => Game, (game) => game.collections)
  games: Game[];
}
