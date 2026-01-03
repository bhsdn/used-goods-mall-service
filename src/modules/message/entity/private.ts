import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 私信
 */
@Entity('yh_private_messages')
export class PrivateMessageEntity extends BaseEntity {
  @Index()
  @Column({ comment: '发送者ID' })
  senderId: number;

  @Index()
  @Column({ comment: '接收者ID' })
  receiverId: number;

  @Index()
  @Column({ comment: '关联商品ID', nullable: true })
  goodsId: number;

  @Column({ comment: '内容', type: 'text' })
  content: string;

  @Column({ comment: '是否已读', default: false })
  isRead: boolean;
}
