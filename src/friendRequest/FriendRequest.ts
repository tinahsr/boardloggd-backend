import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { User } from '../user/User.js';

@Entity()
export class FriendRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @UpdateDateColumn()
  timestamp: string;

  @ManyToOne(() => User)
  requestingUser: Relation<User>;

  @ManyToOne(() => User)
  requestedUser: Relation<User>;

  @Column({ default: false })
  denied: boolean;
}
