import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { XMLParser } from "fast-xml-parser";

@Injectable()
export class BggService {
  private readonly api1Url = "https://boardgamegeek.com/xmlapi";
  private readonly api2Url = "https://boardgamegeek.com/xmlapi2";
  private readonly rawParser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });

  constructor(private readonly config: ConfigService) {}

  async searchGamesRaw(title: string, exact = false): Promise<unknown> {
    const token = this.config.getOrThrow<string>("BGG_TOKEN");

    const params = new URLSearchParams({ search: title });
    if (exact) params.set("exact", "1");

    const res = await fetch(`${this.api1Url}/search?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new HttpException(`BGG request failed: ${res.status}`, HttpStatus.BAD_GATEWAY);
    }

    const xml = await res.text();
    return this.rawParser.parse(xml);
  }

  async getGameRaw(id: number): Promise<unknown> {
    const token = this.config.getOrThrow<string>("BGG_TOKEN");

    const res = await fetch(
        `${this.api2Url}/thing?id=${id}&stats=1`,
        { headers: { Authorization: `Bearer ${token}` } },
    );

    if (!res.ok) {
      throw new HttpException(`BGG request failed: ${res.status}`, HttpStatus.BAD_GATEWAY);
    }

    return this.rawParser.parse(await res.text());
  }
}