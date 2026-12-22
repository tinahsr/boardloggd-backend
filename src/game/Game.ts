import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Collection } from '../collection/Collection.js';
import { Genre } from './Genre.js';
import { Tag } from './Tag.js';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class Game {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'bggId', unique: true })
  bggId: string;

  @Column()
  lastFetchedAt: Date;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true, default: null })
  imageUrl: string | null;

  @Column({ type: 'text' })
  description: string;

  @Column()
  minPlayerCount: number;

  @Column()
  maxPlayerCount: number;

  @Column()
  publisher: string;

  @ManyToMany(() => Genre, (genre) => genre.games, { cascade: true })
  @JoinTable()
  genres: Genre[];

  @ManyToMany(() => Tag, (tag) => tag.games, { cascade: true })
  @JoinTable()
  tags: Tag[];

  @Column({ type: 'float', nullable: true })
  rating: number | null;

  @ManyToMany(() => Collection, (collection) => collection.games)
  collections: Collection[];
}
