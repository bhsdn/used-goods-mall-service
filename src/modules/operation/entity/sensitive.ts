import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 敏感词
 */
@Entity('yh_sensitive_words')
export class SensitiveWordEntity extends BaseEntity {
  @Index()
  @Column({ comment: '敏感词', length: 100 })
  word: string;

  @Column({
    comment: '类型',
    type: 'smallint',
    default: 1,
    dict: ['', '禁止', '替换'],
  })
  type: number;
}
