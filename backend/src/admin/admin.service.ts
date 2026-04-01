import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Work } from '../works/work.entity';
import { PageContent } from '../works/page-content.entity';
const { PDFParse } = require('pdf-parse');
import * as Tesseract from 'tesseract.js';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(Work)
    private workRepo: Repository<Work>,
    @InjectRepository(PageContent)
    private pageRepo: Repository<PageContent>,
  ) {}

  async processPdf(file: any) {
    const dataBuffer = file.buffer;
    
    // Create the Work record
    const work = this.workRepo.create({
      title: file.originalname.replace('.pdf', ''),
      status: 'processing',
    });
    const savedWork = await this.workRepo.save(work);

    // Initial parsing using pdf-parse (for text-based PDFs)
    try {
      console.log(`Starting processing for PDF: ${file.originalname}`);
      this.logger.log(`Starting extraction for Work: ${savedWork.title} (ID: ${savedWork.id})`);
      
      const uint8Array = new Uint8Array(file.buffer);
      const instance = new PDFParse(uint8Array);
      await instance.load();
      const result = await instance.getText();
      const pdfPages = result.pages || [];

      if (pdfPages.length > 0) {
        this.logger.log(`Extracted ${pdfPages.length} pages via pdf-parse for Work ID: ${savedWork.id}`);
        for (const pdfPage of pdfPages) {
          await this.pageRepo.save({
            work: savedWork,
            pageNumber: pdfPage.num,
            rawText: pdfPage.text,
            status: 'pending'
          });
        }
        
        savedWork.status = 'completed';
        await this.workRepo.save(savedWork);
        this.logger.log(`Ingestion completed for Work ID: ${savedWork.id}`);
        return savedWork;
      }

      this.logger.log(`No text found via pdf-parse, falling back to image-based OCR for Work ID: ${savedWork.id}`);

      // Fallback: Image extraction via pdf-lib and OCR via tesseract.js
      const pdfDoc = await PDFDocument.load(file.buffer);
      this.runOcrInBackground(savedWork, dataBuffer);
      
      return savedWork;
    } catch (err) {
      console.error('------- PDF PARSE ERROR -------');
      console.error(err);
      
      // Even if PDFParse fails, try OCR before giving up
      console.log('PDFParse failed, attempting OCR as fallback...');
      this.runOcrInBackground(savedWork, dataBuffer);
      return savedWork;
    }
  }

  async getWorks() {
    const works = await this.workRepo.find({
      relations: ['pages'],
      order: { createdAt: 'DESC' }
    });

    return works.map(w => ({
      ...w,
      pageCount: w.pages?.length || 0,
      verifiedCount: w.pages?.filter(p => p.status === 'reviewed').length || 0
    }));
  }

  async getWork(id: string) {
    return await this.workRepo.findOneBy({ id });
  }

  async getPages(workId: string) {
    return await this.pageRepo.find({ 
      where: { work: { id: workId } }, 
      order: { pageNumber: 'ASC' } 
  });
  }

  async updateWork(id: string, update: any) {
    await this.workRepo.update(id, update);
    return await this.workRepo.findOneBy({ id });
  }

  async updatePage(id: string, update: any) {
    const updateData: any = { status: 'reviewed' };
    if (update.editedText !== undefined) updateData.editedText = update.editedText;
    if (update.chapterTitle !== undefined) updateData.chapterTitle = update.chapterTitle;
    if (update.pageNumber !== undefined) updateData.pageNumber = update.pageNumber;

    try {
      await this.pageRepo.update(id, updateData);
    } catch (error: any) {
      if (error.code === '23505' || error.message.includes('UNIQUE')) {
         throw new InternalServerErrorException('Page number already exists in this volume.');
      }
      throw error;
    }
    return await this.pageRepo.findOneBy({ id });
  }

  async deletePage(id: string) {
    const page = await this.pageRepo.findOne({ where: { id }, relations: ['work'] });
    if (!page) return;

    const workId = page.work.id;
    const pageNum = page.pageNumber;

    await this.pageRepo.delete(id);

    const subsequentPages = await this.pageRepo.find({
      where: { work: { id: workId }, pageNumber: MoreThan(pageNum) },
      order: { pageNumber: 'ASC' }
    });

    for (const p of subsequentPages) {
      await this.pageRepo.update(p.id, { pageNumber: p.pageNumber - 1 });
    }
  }

  async splitPage(id: string, text1: string, text2: string) {
    const page = await this.pageRepo.findOne({ where: { id }, relations: ['work'] });
    if (!page) throw new InternalServerErrorException('Page not found');

    const workId = page.work.id;
    const pageNum = page.pageNumber;

    const subsequentPages = await this.pageRepo.find({
      where: { work: { id: workId }, pageNumber: MoreThan(pageNum) },
      order: { pageNumber: 'DESC' }
    });

    for (const p of subsequentPages) {
      await this.pageRepo.update(p.id, { pageNumber: p.pageNumber + 1 });
    }

    await this.pageRepo.update(id, { editedText: text1, status: 'reviewed' });

    const newPage = this.pageRepo.create({
      work: page.work,
      pageNumber: pageNum + 1,
      rawText: text2,
      editedText: text2,
      status: 'pending'
    });
    
    return await this.pageRepo.save(newPage);
  }

  async deleteWork(id: string) {
    // Delete the work - related pages will be deleted if cascade is set in entity
    // In our case, we'll delete pages manually just to be safe if cascade isn't perfect
    await this.pageRepo.delete({ work: { id } });
    return await this.workRepo.delete(id);
  }

  // Implementation for background OCR logic
  private async runOcrInBackground(work: Work, buffer: Buffer) {
    const worker = await Tesseract.createWorker('mar+hin+eng');
    try {
      console.log(`[OCR] Background task started for Work ID: ${work.id}`);
      
      // Load the PDF to handle image extraction
      // Using pdf-lib to extract embedded images if it's a scanned PDF
      const pdfDoc = await PDFDocument.load(buffer);
      const pages = pdfDoc.getPages();
      let pageCreatedCount = 0;

      console.log(`[OCR] PDF Loaded. Number of pages: ${pages.length}`);

      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        console.log(`[OCR] Processing Page ${i + 1}/${pages.length}`);
        
        let extractedText = '';
        
        // Try to find the image on the page
        // Most scanned PDFs have the raw image in an XObject
        try {
          // Accessing resources and XObjects using pdf-lib's internal dictionary structure
          const resources = (page.node as any).get(PDFName.of('Resources'));
          if (resources) {
            const xObjects = resources.get(PDFName.of('XObject'));
            if (xObjects) {
              const xObjectMap = xObjects.dict || xObjects;
              const keys = xObjectMap.keys ? xObjectMap.keys() : Object.keys(xObjectMap);
              
              for (const name of keys) {
                const xObject = xObjectMap.get ? xObjectMap.get(name) : xObjectMap[name];
                
                // Extract the image if it's a raw stream
                // Use constructor name or duck typing if instanceof fails in some Node environments
                if (xObject instanceof PDFRawStream || (xObject as any).constructor?.name === 'PDFRawStream') {
                  const subtype = xObject.dict.get(PDFName.of('Subtype'));
                  if (subtype === PDFName.of('Image')) {
                     const imageBuffer = Buffer.from(xObject.contents);
                     console.log(`[OCR] Image found on page ${i + 1}, performing recognition...`);
                     
                     // Process the image buffer with Tesseract
                     const { data: { text } } = await worker.recognize(imageBuffer);
                     extractedText += text + '\n';
                  }
                }
              }
            }
          }
        } catch (innerErr) {
          console.error(`[OCR] Failed to extract image from page ${i + 1}:`, innerErr);
        }

        if (extractedText.trim()) {
          await this.pageRepo.save({
            work,
            pageNumber: i + 1,
            rawText: extractedText.trim(),
            status: 'pending'
          });
          pageCreatedCount++;
        }
      }

      if (pageCreatedCount > 0) {
        work.status = 'completed';
      } else {
        // If we found no text and no images, it's an error
        console.warn(`[OCR] No images or text found in Work ID: ${work.id}`);
        work.status = 'error';
      }

      await this.workRepo.save(work);
      console.log(`[OCR] Background task completed with ${pageCreatedCount} pages for Work ID: ${work.id}`);
    } catch (err) {
      console.error(`[OCR] Background task CRITICAL failure for Work ID: ${work.id}:`, err);
      // Ensure work status is updated to error
      work.status = 'error';
      await this.workRepo.save(work);
    } finally {
      await worker.terminate();
    }
  }
}
