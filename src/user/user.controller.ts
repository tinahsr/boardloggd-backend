import { UserService } from './user.service.js';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Patch,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { CreateUserDTO } from './DTO/CreateUserDTO.js';
import { OkDTO } from '../serverDTO/OkDTO.js';
import { AuthService } from '../auth/auth.service.js';
import express from 'express';
import { AuthGuard } from '../auth/auth.guard.js';
import { User } from './User.js';
import { UpdatePasswordDTO } from './DTO/UpdatePasswordDTO.js';
import { UserDecorator } from '../utils/user.decorator.js';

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
