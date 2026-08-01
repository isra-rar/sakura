import { Module } from '@nestjs/common';
import { ProgramController } from './program.controller';
import { ProgramRepository } from './program.repository';
import { ProgramService } from './program.service';

@Module({
  controllers: [ProgramController],
  providers: [ProgramService, ProgramRepository],
})
export class ProgramModule {}
