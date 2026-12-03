import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { Collection } from '../collection/Collection.js';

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

  @Column({ default: 'empty.png' })
  imageUrl: string;

  @Column()
  description: string;

  @Column()
  playerCount: number;

  @Column()
  publisher: string;

  @Column()
  genres: string[];

  @Column()
  tags: string[];

  @Column()
  rating: string;

  @ManyToMany(() => Collection, (collection) => collection.games)
  collections: Collection[];
}
