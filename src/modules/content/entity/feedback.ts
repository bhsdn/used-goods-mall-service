import {
  BaseEntity,
  transformerJson,
  transformerTime,
} from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 意见反馈
 */
@Entity('yh_feedbacks')
export class FeedbackEntity extends BaseEntity {
  @Index()
  @Column({ comment: '用户ID' })
  userId: number;

  @Column({ comment: '反馈内容', type: 'text' })
  content: string;

  @Column({
    comment: '图片',
    type: 'json',
    nullable: true,
    transformer: transformerJson,
  })
  images: string[];

  @Column({ comment: '联系方式', length: 100, nullable: true })
  contact: string;

  @Column({
    comment: '状态',
    type: 'smallint',
    default: 0,
    dict: ['待处理', '已处理'],
  })
  status: number;

  @Column({ comment: '回复内容', type: 'text', nullable: true })
  reply: string;

  @Column({ comment: '处理人ID', nullable: true })
  handlerId: number;

  @Column({
    comment: '处理时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  handleTime: Date;
}
