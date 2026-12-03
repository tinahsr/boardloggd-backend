import {
  Column,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../user/User.js';
import { LoggedEntry } from './LoggedEntry.js';

@Entity()
export class Player {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // two people in one game can have the same number. when user selects "winner" in frontend, the number is set to 1.
  // if the user selects "loser" in frontend, the number is set to 99.
  @Column()
  rank: number;

  @OneToOne(() => User)
  user: User;

  @ManyToOne(() => LoggedEntry, (loggedEntry) => loggedEntry.players)
  loggedEntry: LoggedEntry;
}
