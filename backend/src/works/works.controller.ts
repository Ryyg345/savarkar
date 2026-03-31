import { Controller, Get, Param, Query } from '@nestjs/common';
import { WorksService } from './works.service';

@Controller('works')
export class WorksController {
  constructor(private readonly worksService: WorksService) {}

  @Get()
  async findAll(@Query('q') query: string) {
    return await this.worksService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.worksService.findOne(id);
  }

  @Get(':id/pages')
  async getPages(@Param('id') id: string) {
    return await this.worksService.getPages(id);
  }
}
