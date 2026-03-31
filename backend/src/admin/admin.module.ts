import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Work } from '../works/work.entity';
import { PageContent } from '../works/page-content.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Work, PageContent])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
