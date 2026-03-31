import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, Index } from 'typeorm';
import { Work } from './work.entity';

@Entity()
@Index(['work', 'pageNumber'], { unique: true })
export class PageContent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Work, (work) => work.pages)
  work: Work;

  @Column()
  pageNumber: number;

  @Column({ type: 'text', nullable: true })
  rawText: string;

  @Column({ type: 'text', nullable: true })
  editedText: string;

  @Column({ nullable: true })
  chapterTitle: string;

  @Column({ default: 'pending' }) // pending, reviewed
  status: string;
}
