import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../user/User.js';
import { Game } from '../game/Game.js';
import { Player } from './Player.js';

@Entity()
export class LoggedEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: Relation<User>;

  @ManyToOne(() => Game)
  game: Game;

  @Column()
  playtime: number;

  @Column()
  rating: number;

  @Column()
  date: Date;

  @OneToMany(() => Player, (player) => player.loggedEntry)
  players: Player[];
}
