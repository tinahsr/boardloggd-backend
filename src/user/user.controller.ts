import { UserService } from './user.service.js';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseFilePipeBuilder,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CreateUserDTO } from './DTO/CreateUserDTO.js';
import { OkDTO } from '../serverDTO/OkDTO.js';
import { AuthService } from '../auth/auth.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { User } from './User.js';
import { UpdatePasswordDTO } from './DTO/UpdatePasswordDTO.js';
import { UserDecorator } from '../utils/user.decorator.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'node:path';
import { UpdateProfileDTO } from './DTO/UpdateProfileDTO.js';
import { GetUserProfileDTO } from './DTO/GetUserProfileDTO.js';
import { GetUserDataDTO } from './DTO/GetUserDataDTO.js';
import express from 'express';

@ApiTags('user')
@Controller('user')
export class UserController {
  constructor(
    public readonly userService: UserService,
    public readonly authService: AuthService,
  ) {}

  @ApiResponse({
    type: OkDTO,
    description: 'Creates a new user',
    status: HttpStatus.CREATED,
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async createUser(@Body() body: CreateUserDTO, @Res() res: express.Response) {
    if (!body.agb) {
      throw new BadRequestException(
        'You must accept the terms and conditions to register',
      );
    }
    if (body.password !== body.passwordConfirm) {
      throw new BadRequestException('Passwords must match');
    }

    await this.userService.createUser(body);

    const tokens = await this.authService.signIn(body.email, body.password);
    res.cookie('refresh_token', tokens.refresh_token, {
      httpOnly: true,
      secure: !JSON.parse(process.env.API_CORS ?? 'false'),
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ access_token: tokens.access_token });
  }

  @ApiResponse({
    type: GetUserProfileDTO,
    description: 'gets data for the profile',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/profile/:userId')
  async getUserProfile(
    @Param('userId') userId: string,
    @UserDecorator() user: User,
  ): Promise<GetUserProfileDTO> {
    const userProfile = await this.userService.findById(userId);
    const isUser = user.id === userProfile.id;

    return GetUserProfileDTO.fromEntity(userProfile, isUser);
  }

  @ApiResponse({
    type: GetUserProfileDTO,
    description: 'gets data for the own profile',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/ownProfile')
  async getOwnUserProfile(
    @UserDecorator() user: User,
  ): Promise<GetUserProfileDTO> {
    const userProfile = await this.userService.findById(user.id);

    return GetUserProfileDTO.fromEntity(userProfile, true);
  }

  @ApiResponse({
    type: GetUserDataDTO,
    description: 'gets user Data for editing the user',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/updateData')
  async getUserData(@UserDecorator() user: User): Promise<GetUserDataDTO> {
    return GetUserDataDTO.fromEntity(user);
  }

  @ApiResponse({
    status: 200,
    description: 'Successfully fetched the profile picture',
    content: {
      'image/png': {
        example: 'Profile picture image file',
      },
      'image/jpeg': {
        example: 'Profile picture image file',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Profile picture not found',
  })
  @ApiParam({
    name: 'image',
    description: 'The filename of the profile picture to fetch',
    example: 'profile123.png',
  })
  @Get('profilePicture/:image')
  getImage(@Param('image') image: string, @Res() res: express.Response) {
    const path = this.userService.getProfilePicturePath(image);
    res.sendFile(path);
  }

  @ApiResponse({
    type: OkDTO,
    description: 'Deletes a users profile picture',
    status: HttpStatus.OK,
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Delete('/profilePicture')
  async deleteProfilePicture(@UserDecorator() user: User) {
    await this.userService.updateProfilePic(user.id, null);

    return new OkDTO(true, 'Deleting profile picture was successful');
  }

  @ApiResponse({
    type: OkDTO,
    description: 'Updates a users profile',
    status: HttpStatus.OK,
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Patch('/profile')
  async updateProfile(
    @Body() body: UpdateProfileDTO,
    @UserDecorator() user: User,
  ): Promise<OkDTO> {
    await this.userService.updateUserProfile(user.id, body);
    return new OkDTO(true, 'user profile was updated successfully');
  }

  @ApiResponse({
    type: OkDTO,
    description: 'posts a profile picture',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Post('profilePicture')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/profilePictures',
        filename: (_req: any, file, callback) => {
          const randomName = Array.from({ length: 32 }, () =>
            Math.floor(Math.random() * 36).toString(36),
          ).join('');
          callback(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
      limits: {
        fileSize: 5242880,
      },
      fileFilter: (req, file, callback) => {
        console.log('Upload field:', file.fieldname);
        console.log('Upload filename:', file.originalname);
        console.log('Upload MIME type:', file.mimetype);

        if (!file.mimetype.startsWith('image/')) {
          return callback(new Error('Invalid file type'), false);
        }
        callback(null, true);
      },
    }),
  )
  async uploadProfilePicture(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addMaxSizeValidator({
          maxSize: 5242880,
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        }),
    )
    file: Express.Multer.File,
    @UserDecorator() user: User,
  ) {
    await this.userService.updateProfilePic(user.id, file.filename);

    return new OkDTO(true, 'Profile Picture Upload successful');
  }

  @ApiResponse({
    type: OkDTO,
    description: 'Updates a users password',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'New password and password confirmation do not match',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Old password is incorrect',
  })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Patch('/password')
  async updatePassword(
    @Body() body: UpdatePasswordDTO,
    @UserDecorator() user: User,
  ): Promise<OkDTO> {
    if (body.newPassword !== body.newPasswordConfirm) {
      throw new BadRequestException(
        'New password and password confirmation must match',
      );
    }
    const valid = await this.authService.validatePassword(
      body.oldPassword,
      user.password,
    );

    if (!valid) {
      throw new NotFoundException('Old password does not match');
    }

    await this.userService.updatePassword(user.id, body.newPassword);
    return new OkDTO(true, 'password was updated successfully');
  }
}
