import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { XMLParser } from 'fast-xml-parser';
import { decode } from 'he';
import { BGGGameDTO } from './DTO/BGGGameDTO.js';

type OneOrMany<T> = T | T[];

interface BggThing {
  id: string;
  image?: string;
  description?: string;
  name: OneOrMany<{ type: string; value: string }>;
  minplayers?: { value: string };
  maxplayers?: { value: string };
  link?: OneOrMany<{ type: string; value: string }>;
  statistics?: { ratings?: { average?: { value: string } } };
}

export interface MappedGame {
  bggId: string;
  lastFetchedAt: Date;
  name: string;
  imageUrl: string | null;
  description: string;
  minPlayerCount: number;
  maxPlayerCount: number;
  publisher: string;
  genres: string[];
  tags: string[];
  rating: number;
}

const toArray = <T>(value?: OneOrMany<T>): T[] => [value ?? []].flat() as T[];

@Injectable()
export class BggService {
  private readonly api1Url = 'https://boardgamegeek.com/xmlapi';
  private readonly api2Url = 'https://boardgamegeek.com/xmlapi2';
  private readonly parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    htmlEntities: true,
    isArray: (tagName) => tagName === 'boardgame',
  });

  constructor(private readonly config: ConfigService) {}

  private async fetchXml(url: string): Promise<any> {
    const token = this.config.getOrThrow<string>('BGG_TOKEN');
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new HttpException(
        `BGG request failed: ${res.status}`,
        HttpStatus.BAD_GATEWAY,
      );
    }

    return this.parser.parse(await res.text());
  }

  async searchGames(title: string): Promise<BGGGameDTO[]> {
    const params = new URLSearchParams({ search: title });
    const data = await this.fetchXml(`${this.api1Url}/search?${params}`);

    return (data.boardgames.boardgame ?? []).map((game: any) => ({
      BGGId: Number(game.objectid),
      name: String(
        typeof game.name === 'object' ? game.name['#text'] : game.name,
      ),
      publishedAt: String(game.yearpublished ?? ''),
    }));
  }

  async getGames(ids: number[]): Promise<MappedGame[]> {
    const games: MappedGame[] = [];

    for (let i = 0; i < ids.length; i += 20) {
      const chunk = ids.slice(i, i + 20).join(',');
      const data = await this.fetchXml(
        `${this.api2Url}/thing?id=${chunk}&stats=1`,
      );
      const items = toArray<BggThing>(data.items?.item);
      games.push(...items.map((item) => this.mapGame(item)));
    }

    return games;
  }

  async searchGameDetails(title: string, limit = 20): Promise<MappedGame[]> {
    const matches = await this.searchGames(title);
    const ids = matches.slice(0, limit).map((game) => game.BGGId);

    return this.getGames(ids);
  }

  private mapGame(game: BggThing): MappedGame {
    const names = toArray(game.name);
    const links = toArray(game.link);
    const linkValues = (type: string) =>
      links.filter((l) => l.type === type).map((l) => decode(l.value));

    return {
      bggId: String(game.id),
      lastFetchedAt: new Date(),
      name: decode(
        (names.find((n) => n.type === 'primary') ?? names[0])?.value ?? '',
      ),
      imageUrl: game.image ?? null,
      description: decode(String(game.description ?? '')),
      minPlayerCount: Number(game.minplayers?.value ?? 0),
      maxPlayerCount: Number(game.maxplayers?.value ?? 0),
      publisher: linkValues('boardgamepublisher')[0] ?? 'Unknown',
      genres: linkValues('boardgamecategory'),
      tags: linkValues('boardgamemechanic'),
      rating: Number(game.statistics?.ratings?.average?.value ?? 0),
    };
  }
}
