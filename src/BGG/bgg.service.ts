import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { XMLParser } from 'fast-xml-parser';
import { decode } from 'he';
import { BGGGameDTO } from './DTO/BGGGameDTO.js';

const BGG_API1_URL = 'https://boardgamegeek.com/xmlapi';
const BGG_API2_URL = 'https://boardgamegeek.com/xmlapi2';
const MAX_IDS_PER_REQUEST = 20;
const REQUEST_TIMEOUT_MS = 10_000;

type OneOrMany<T> = T | T[];
type ValueAttr = { value: string };

interface BggSearchItem {
  objectid: string;
  name: string | number | { '#text': string | number };
  yearpublished?: string | number;
}

interface BggThing {
  id: string;
  image?: string;
  description?: string;
  name: OneOrMany<{ type: string; value: string }>;
  minplayers?: ValueAttr;
  maxplayers?: ValueAttr;
  link?: OneOrMany<{ type: string; value: string }>;
  statistics?: { ratings?: { average?: ValueAttr } };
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

/**
 * Wraps a single value in an array, returns arrays unchanged and
 * undefined as an empty array.
 *
 * @param value a single value, an array or undefined
 * @returns the value(s) as an array
 */
const toArray = <T>(value?: OneOrMany<T>): T[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

@Injectable()
export class BggService {
  private readonly token: string;
  private readonly parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    htmlEntities: true,
    isArray: (tagName) => tagName === 'boardgame',
  });

  constructor(config: ConfigService) {
    this.token = config.getOrThrow<string>('BGG_TOKEN');
  }

  /**
   * Sends an authenticated GET request to BGG and parses the XML response.
   *
   * @param url the full request URL
   * @returns the parsed response body
   * @throws HttpException 502 if BGG is not reachable, times out or answers with an error status
   */
  private async fetchXml<T>(url: string): Promise<T> {
    let res: Response;
    try {
      res = await fetch(url, {
        headers: { Authorization: `Bearer ${this.token}` },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new HttpException('BGG not reachable', HttpStatus.BAD_GATEWAY);
    }

    if (!res.ok) {
      throw new HttpException(
        `BGG request failed: ${res.status}`,
        HttpStatus.BAD_GATEWAY,
      );
    }

    return this.parser.parse(await res.text()) as T;
  }

  /**
   * Searches BGG for games by title. Only returns basic data
   *
   * @param title the game title to search for
   * @returns the hits with BGG id, name and year of publication, empty if nothing was found
   * @throws HttpException 502 if the BGG request fails
   */
  async searchGames(title: string): Promise<BGGGameDTO[]> {
    const params = new URLSearchParams({ search: title });
    const data = await this.fetchXml<{
      boardgames?: { boardgame?: BggSearchItem[] };
    }>(`${BGG_API1_URL}/search?${params}`);

    return (data.boardgames?.boardgame ?? []).map((game) => ({
      BGGId: Number(game.objectid),
      name: String(
        typeof game.name === 'object' ? game.name['#text'] : game.name,
      ),
      publishedAt: String(game.yearpublished ?? ''),
    }));
  }

  /**
   * Loads the details of several games. The ids are requested in batches
   * of {@link MAX_IDS_PER_REQUEST}, one batch after the other.
   *
   * @param ids the BGG ids of the games
   * @returns the mapped games, in the order BGG returns them
   * @throws HttpException 502 if a BGG request fails
   */
  async getGames(ids: number[]): Promise<MappedGame[]> {
    const games: MappedGame[] = [];

    for (let i = 0; i < ids.length; i += MAX_IDS_PER_REQUEST) {
      const chunk = ids.slice(i, i + MAX_IDS_PER_REQUEST).join(',');
      const data = await this.fetchXml<{
        items?: { item?: OneOrMany<BggThing> };
      }>(`${BGG_API2_URL}/thing?id=${chunk}&stats=1`);

      const fetchedAt = new Date();
      games.push(
        ...toArray(data.items?.item).map((item) =>
          this.mapGame(item, fetchedAt),
        ),
      );
    }

    return games;
  }

  /**
   * Searches games by title and loads the details of the best hits.
   *
   * @param title the game title to search for
   * @param limit maximum number of games to load details for, default 20
   * @returns the mapped games, empty if nothing was found
   * @throws HttpException 502 if a BGG request fails
   */
  async searchGameDetails(title: string, limit = 20): Promise<MappedGame[]> {
    const matches = await this.searchGames(title);
    const ids = matches.slice(0, limit).map((game) => game.BGGId);

    return this.getGames(ids);
  }

  /**
   * Maps a raw BGG game to a {@link MappedGame}.
   *
   * @param game the game as parsed from the BGG response
   * @param fetchedAt the time the data was fetched
   * @returns the mapped game
   */
  private mapGame(game: BggThing, fetchedAt: Date): MappedGame {
    const names = toArray(game.name);
    const links = toArray(game.link);
    const linkValues = (type: string) =>
      links.filter((l) => l.type === type).map((l) => decode(l.value));

    return {
      bggId: String(game.id),
      lastFetchedAt: fetchedAt,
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
