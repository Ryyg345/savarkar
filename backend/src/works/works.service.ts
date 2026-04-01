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

  async search(query: string) {
    if (!query || query.trim().length === 0) return [];

    const qs = `%${query}%`;
    const results = await this.pageRepo.createQueryBuilder('page')
      .leftJoinAndSelect('page.work', 'work')
      .where('page.editedText ILIKE :q OR page.rawText ILIKE :q OR page.chapterTitle ILIKE :q OR work.title ILIKE :q', { q: qs })
      .take(50)
      .getMany();

    return results.map(p => {
      // Create a small snippet around the matched text
      const fullText = p.editedText || p.rawText || '';
      let snippet = fullText;
      
      const matchIndex = fullText.toLowerCase().indexOf(query.toLowerCase());
      if (matchIndex !== -1) {
        const start = Math.max(0, matchIndex - 60);
        const end = Math.min(fullText.length, matchIndex + query.length + 60);
        snippet = (start > 0 ? '...' : '') + fullText.substring(start, end) + (end < fullText.length ? '...' : '');
      } else {
        snippet = fullText.substring(0, 150) + '...';
      }

      return {
        workId: p.work.id,
        workTitle: p.work.title,
        pageId: p.id,
        pageNumber: p.pageNumber,
        chapterTitle: p.chapterTitle,
        snippet
      };
    });
  }
}
