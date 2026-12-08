import { Module } from '@nestjs/common';
import { MembersController } from './members.controller.js';
import { MembersService } from './members.service.js';

/**
 * Feature module untuk domain Anggota (Members).
 * Mengekspor MembersService agar dapat digunakan oleh LoansModule melalui Dependency Injection.
 */
@Module({
  controllers: [MembersController],
  providers: [MembersService],
  exports: [MembersService],
})
export class MembersModule {}
