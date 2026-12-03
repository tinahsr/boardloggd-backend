import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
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
  user: Relation<User>;

  @ManyToMany(() => Game, (game) => game.collections)
  @JoinTable()
  games: Game[];
}
