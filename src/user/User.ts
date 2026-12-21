import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  JoinTable,
  ManyToMany,
  BeforeInsert,
  OneToMany,
} from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { FriendRequest } from '../friendRequest/FriendRequest.js';
import { Collection } from '../collection/Collection.js';
import { LoggedEntry } from '../loggedEntry/LoggedEntry.js';

@Entity()
export class User {
  @BeforeInsert()
  async setPassword?(password: string) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(password || this.password, salt);
  }

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, nullable: true })
  email: string;

  @Column({ unique: true, nullable: true })
  username: string;

  @Column({ nullable: true })
  password: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ type: 'date' })
  birthday: string;

  @Column({ type: 'varchar', nullable: true })
  imageUrl: string | null;

  @Column({ nullable: true })
  profileText: string;

  @ManyToMany(() => User, (user) => user.friendOf)
  @JoinTable({ name: 'FriendshipDB' })
  friends: User[];

  @ManyToMany(() => User, (user) => user.friends)
  friendOf: User[];

  @OneToMany(() => FriendRequest, (request) => request.requestedUser)
  receivedFriendRequests: FriendRequest[];

  @OneToMany(() => FriendRequest, (request) => request.requestingUser)
  sentFriendRequests: FriendRequest[];

  @OneToMany(() => Collection, (collection) => collection.user)
  collections: Collection[];

  @OneToMany(() => LoggedEntry, (entry) => entry.user)
  loggedEntries: LoggedEntry[];
}
