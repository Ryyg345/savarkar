import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Work } from './work.entity';
import { PageContent } from './page-content.entity';

@Injectable()
export class WorksService {
  constructor(
    @InjectRepository(Work)
    private readonly workRepo: Repository<Work>,
    @InjectRepository(PageContent)
    private readonly pageRepo: Repository<PageContent>,
  ) {}

  async findAll() {
    return await this.workRepo.find({ order: { title: 'ASC' } });
  }

  async findOne(id: string) {
    const work = await this.workRepo.findOne({ where: { id } });
    if (!work) throw new NotFoundException('Work not found');
    return work;
  }

  async getPages(workId: string) {
    return await this.pageRepo.find({
      where: { work: { id: workId } },
      order: { pageNumber: 'ASC' },
    });
  }
}
