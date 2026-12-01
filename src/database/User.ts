import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  JoinTable,
  ManyToMany,
  BeforeInsert,
} from 'typeorm';
import * as bcrypt from 'bcryptjs';

@Entity()
export class UserDB {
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

  @Column({ default: 'empty.png' })
  profilePicture: string;

  @Column({ nullable: true })
  profileText: string;

  @ManyToMany(() => UserDB, (user) => user.friendOf)
  @JoinTable({ name: 'FriendshipDB' })
  friends: UserDB[];

  @ManyToMany(() => UserDB, (user) => user.friends)
  friendOf: UserDB[];
}