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

@Entity()
export class Game {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  BGGId: string;

  @Column()
  lastFetchedAt: Date;

  @Column()
  name: string;

  @Column({ nullable: true, default: null })
  imageUrl: string | null;

  @Column({ type: 'text' })
  description: string;

  @Column()
  playerCount: number;

  @Column()
  publisher: string;

  @ManyToMany(() => Genre, (genre) => genre.games, { cascade: true })
  @JoinTable()
  genres: Genre[];

  @ManyToMany(() => Tag, (tag) => tag.games, { cascade: true })
  @JoinTable()
  tags: Tag[];

  @Column({ type: 'float' })
  rating: number;

  @ManyToMany(() => Collection, (collection) => collection.games)
  collections: Collection[];
}
