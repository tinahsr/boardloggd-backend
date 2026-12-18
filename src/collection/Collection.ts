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
  OWNED_GAMES = 'OWNED_GAMES',
  CUSTOM = 'CUSTOM',
}

@Entity()
export class Collection {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'simple-enum', enum: collectionType })
  collectionType: collectionType;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'int', nullable: true })
  maxEntries: number | null;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  user: Relation<User>;

  @ManyToMany(() => Game, (game) => game.collections)
  @JoinTable()
  games: Game[];
}
