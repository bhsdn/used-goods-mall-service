import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 系统消息
 */
@Entity('yh_system_messages')
export class SystemMessageEntity extends BaseEntity {
  @Index()
  @Column({ comment: '接收用户ID' })
  userId: number;

  @Column({ comment: '标题', length: 200 })
  title: string;

  @Column({ comment: '内容', type: 'text' })
  content: string;

  @Column({
    comment: '类型：1审核通知 2会员提醒 3系统公告',
    type: 'smallint',
    default: 1,
  })
  type: number;

  @Column({ comment: '是否已读', default: false })
  isRead: boolean;
}
