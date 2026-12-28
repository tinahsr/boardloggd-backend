import { EntityManager } from 'typeorm';
import { User } from '../user/User.js';
import { Collection, collectionType } from './Collection.js';

// System collections every user gets by default
const DEFAULT_COLLECTIONS = [
  { type: collectionType.FAVORITE_GAMES, name: 'Favorites' },
  { type: collectionType.OWNED_GAMES, name: 'Owned games' },
] as const;

export async function createDefaultCollections(
  manager: EntityManager,
  user: User,
): Promise<Collection[]> {
  const collections = DEFAULT_COLLECTIONS.map(({ type, name }) =>
    manager.create(Collection, {
      collectionType: type,
      name,
      maxEntries: null,
      user,
      games: [],
    }),
  );

  return manager.save(collections);
}
