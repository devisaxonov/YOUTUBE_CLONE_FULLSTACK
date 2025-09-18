import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class SeederService implements OnModuleInit {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async seedAll() {
    await this.seedUsers();
  }

  async seedUsers() {
    const username = this.configService.get('SUPER_ADMIN_USERNAME')as string;
    const email = this.configService.get('SUPER_ADMIN_EMAIL')as string;
    const password = this.configService.get('SUPER_ADMIN_PASSWORD') as string;
    const phoneNumber = this.configService.get('SUPER_ADMIN_PHONE') as string;
    const firstName = this.configService.get('SUPER_ADMIN_FIRSTNAME') || 'Super' as string;
    const lastName = this.configService.get('SUPER_ADMIN_LASTNAME') || 'Admin' as string;
    const hashPass = await bcrypt.hash(password, 12);

    const findExistsAdmin = await this.prisma.user.findFirst({
      where: { username },
    });

    if (!findExistsAdmin) {
      await this.prisma.user.create({
        data: {
          firstName,
          lastName,
          username,
          phone_number: phoneNumber,
          email,
          password: hashPass,
          role: Role.SUPERADMIN,
        },
      });
      this.logger.log('SuperAdmin created successfully');
    } else {
      this.logger.warn('SuperAdmin existed');
    }
  }

  async onModuleInit() {
    try {
      await this.seedAll();
    } catch (error) {
      this.logger.error(error);
    }
  }
}
