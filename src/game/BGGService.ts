import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { XMLParser } from "fast-xml-parser";
import { BGGGameDTO } from './DTO/BGGGameDTO.js';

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

  async searchGames(title: string): Promise<BGGGameDTO[]> {
    const token = this.config.getOrThrow<string>('BGG_TOKEN');

    const params = new URLSearchParams({ search: title });

    const res = await fetch(`${this.api1Url}/search?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new HttpException(
        `BGG request failed: ${res.status}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
    const data = this.parser.parse(await res.text());

    return (data.boardgames.boardgame ?? []).map((game: any) => ({
      BGGId: Number(game.objectid),
      name: String(
        typeof game.name === 'object' ? game.name['#text'] : game.name,
      ),
      publishedAt: String(game.yearpublished ?? ''),
    }));
  }

  async getGameRaw(id: number): Promise<unknown> {
    const token = this.config.getOrThrow<string>('BGG_TOKEN');

    const res = await fetch(`${this.api2Url}/thing?id=${id}&stats=1`, {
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
}