import { Controller, Post, UseInterceptors, UploadedFile, Param, Get, Body, Delete, Patch } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadWork(@UploadedFile() file: any) {
    // Basic implementation to store and trigger OCR
    return await this.adminService.processPdf(file);
  }

  @Get('works')
  async getWorks() {
    return await this.adminService.getWorks();
  }

  @Get('works/:id')
  async getWork(@Param('id') id: string) {
    return await this.adminService.getWork(id);
  }

  @Get('works/:id/pages')
  async getPages(@Param('id') workId: string) {
    return await this.adminService.getPages(workId);
  }

  @Post('pages/:id')
  async updatePage(@Param('id') id: string, @Body() update: any) {
    return await this.adminService.updatePage(id, update);
  }

  @Delete('works/:id')
  async deleteWork(@Param('id') id: string) {
    return await this.adminService.deleteWork(id);
  }

  @Delete('pages/:id')
  async deletePage(@Param('id') id: string) {
    return await this.adminService.deletePage(id);
  }

  @Post('pages/:id/split')
  async splitPage(@Param('id') id: string, @Body() body: { text1: string, text2: string }) {
    return await this.adminService.splitPage(id, body.text1, body.text2);
  }

  @Patch('works/:id')
  async updateWork(@Param('id') id: string, @Body() update: any) {
    return await this.adminService.updateWork(id, update);
  }
}
