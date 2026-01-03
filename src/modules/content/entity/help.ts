import { BaseEntity } from '../../base/entity/base';
import { Column, Entity } from 'typeorm';

/**
 * 帮助文章
 */
@Entity('yh_help_articles')
export class HelpArticleEntity extends BaseEntity {
  @Column({ comment: '标题', length: 200 })
  title: string;

  @Column({ comment: '内容', type: 'text' })
  content: string;

  @Column({ comment: '排序', default: 0 })
  sort: number;

  @Column({
    comment: '状态',
    type: 'smallint',
    default: 1,
    dict: ['禁用', '启用'],
  })
  status: number;
}
