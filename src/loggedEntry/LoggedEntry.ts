import { Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../user/User.js';
import { Game } from '../game/Game.js';
import { Player } from './Player.js';

@Entity()
export class LoggedEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: User;

  @ManyToOne(() => Game)
  game: Game;

  @OneToMany(() => Player, (player) => player.loggedEntry)
  players: Player[];
}
