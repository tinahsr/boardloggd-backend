import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../user/User.js';

@Entity()
export class FriendRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @UpdateDateColumn()
  timestamp: string;

  @ManyToOne(() => User)
  requestingUser: User;

  @ManyToOne(() => User)
  requestedUser: User;

  @Column({ default: false })
  denied: boolean;
}
