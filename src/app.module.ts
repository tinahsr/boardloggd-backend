import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { JWTConstants } from './auth/constants.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { databaseConfig, databaseConfigForFeature } from './database.config.js';
import { staticDeploymentModule } from './static-delivery.config.js';
import { JwtModule } from '@nestjs/jwt';
import { GameController } from './game/game.controller.js';
import { GameService } from './game/game.service.js';
import { FilterController } from './game/filter.controller.js';
import { FilterService } from './game/filter.service.js';
import { UserController } from './user/user.controller.js';
import { UserService } from './user/user.service.js';
import { AuthService } from './auth/auth.service.js';
import { AuthController } from './auth/auth.controller.js';
import { FriendRequestController } from './friendRequest/FriendRequest.controller.js';
import { FriendRequestService } from './friendRequest/FriendRequest.service.js';
import { CollectionService } from './collection/Collection.service.js';
import { CollectionController } from './collection/Collection.controller.js';
import { BggService } from './BGG/bgg.service.js';
import { BGGController } from './BGG/bgg.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      ignoreEnvVars: false,
      isGlobal: true,
      envFilePath: ['.env.development.local', '.env.development', '.env'],
    }),
    databaseConfig(),
    databaseConfigForFeature(),
    staticDeploymentModule(),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '120s' },
      }),
    }),
  ],
  controllers: [
    AppController,
    GameController,
    FilterController,
    UserController,
    AuthController,
    FriendRequestController,
    CollectionController,
    BGGController,
  ],
  providers: [
    AppService,
    GameService,
    FilterService,
    UserService,
    AuthService,
    FriendRequestService,
    CollectionService,
    JWTConstants,
    BggService,
  ],
})
export class AppModule {}
