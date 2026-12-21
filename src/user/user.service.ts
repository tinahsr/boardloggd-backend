import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from './User.js';
import { CreateUserDTO } from './DTO/CreateUserDTO.js';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import { UpdateProfileDTO } from './DTO/UpdateProfileDTO.js';
import { createDefaultCollections } from '../collection/defaultCollection.js';
import { join, basename } from 'node:path';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}
  /**
   * Creates a new user in the database.
   *
   * @param {CreateUserDTO} body - Data transfer object containing user information.
   * @returns {Promise<User>} - The newly created user.
   * @throws {BadRequestException} - If the email or username is already taken.
   */
  async createUser(body: CreateUserDTO): Promise<User> {
    const [existingEmail, existingUsername] = await Promise.all([
      this.userRepository.findOne({ where: { email: body.email } }),
      this.userRepository.findOne({ where: { username: body.username } }),
    ]);

    if (existingEmail) {
      throw new BadRequestException('e-mail address is already taken');
    }
    if (existingUsername) {
      throw new BadRequestException('username is already taken');
    }

    const newUser: User = this.userRepository.create();
    newUser.firstName = body.firstName;
    newUser.lastName = body.lastName;
    newUser.email = body.email;
    newUser.username = body.username;
    newUser.password = body.password;
    newUser.birthday = body.birthday;

    // user can never exist without Favorites / Owned games
    return this.dataSource.transaction(async (manager) => {
      const savedUser = await manager.save(newUser);
      await createDefaultCollections(manager, savedUser);
      return savedUser;
    });
  }

  /**
   * Finds a user by their email address.
   *
   * @param {string} email - The email address to search for.
   * @returns {Promise<User>} - The user with the specified email.
   * @throws {NotFoundException} - If no user with the given email is found.
   */
  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (user === null) {
      throw new NotFoundException(
        `The user with the email "${email}" does not exist`,
      );
    }

    return user;
  }

  /**
   * Finds a user by their username.
   *
   * @param {string} username - The username to search for.
   * @returns {Promise<User>} - The user with the specified username.
   * @throws {NotFoundException} - If no user with the given username is found.
   */
  async findByUsername(username: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { username },
    });
    if (user === null) {
      throw new NotFoundException(
        `The user with the username "${username}" does not exist`,
      );
    }

    return user;
  }

  /**
   * Finds a user by their unique ID.
   *
   * @param {string} id - The unique ID of the user to find.
   * @returns {Promise<User>} - The user with the specified ID.
   * @throws {NotFoundException} - If no user with the given ID is found.
   */
  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (user === null) {
      throw new NotFoundException(
        `The user with the id "${id}" does not exist`,
      );
    }

    return user;
  }

  /**
   * Finds a user including their collections for the profile page.
   * Only the game ids per collection are loaded, not the games themselves.
   *
   * @param {string} id - The unique ID of the user to find.
   * @returns {Promise<User>} - The user with their collections.
   * @throws {NotFoundException} - If no user with the given ID is found.
   */
  async findProfileById(id: string): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.collections', 'collection')
      .loadRelationIdAndMap('collection.gameIds', 'collection.games')
      .where('user.id = :id', { id })
      .orderBy('collection.name', 'ASC')
      .getOne();

    if (user === null) {
      throw new NotFoundException(
        `The user with the id "${id}" does not exist`,
      );
    }

    return user;
  }

  /**
   * Updates a user's password.
   *
   * @param {string} id - The unique ID of the user to update.
   * @param {string} password - password to update.
   * @returns {Promise<User>} - The updated user.
   */
  async updatePassword(id: string, password: string): Promise<User> {
    const user = await this.findById(id);

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    return await this.userRepository.save(user);
  }

  /**
   * Updates a user's profile.
   *
   * @param {string} id - The unique ID of the user to update.
   * @param {UpdateProfileDTO} updateData - Partial DTO with fields to update.
   * @returns {Promise<User>} - The updated user.
   */
  async updateUserProfile(
    id: string,
    updateData: UpdateProfileDTO,
  ): Promise<User> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (updateData.username && updateData.username !== user.username) {
      const existingUsername = await this.userRepository.findOne({
        where: { username: updateData.username },
      });
      if (existingUsername) {
        throw new BadRequestException('username is already taken');
      }
    }

    Object.assign(user, updateData);
    return await this.userRepository.save(user);
  }

  /**
   * Updates a user's profile picture.
   *
   * @param {string} id - The unique ID of the user to update.
   * @param profilePic - new profile picture path
   * @returns {Promise<User>} - The updated user.
   */
  async updateProfilePic(id: string, profilePic: string | null): Promise<User> {
    const user = await this.findById(id);

    const currentProfilePic = user.imageUrl;

    user.imageUrl = profilePic;

    if (currentProfilePic) {
      const oldFilePath = `./uploads/profilePictures/${currentProfilePic}`;
      try {
        await fs.promises.unlink(oldFilePath);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
      }
    }

    return await this.userRepository.save(user);
  }

  getProfilePicturePath(filename: string): string {
    const imgPath = join(
      process.cwd(),
      'uploads',
      'profilePictures',
      basename(filename),
    );

    if (!fs.existsSync(imgPath)) {
      throw new NotFoundException('Profile picture not found');
    }
    return imgPath;
  }
}
