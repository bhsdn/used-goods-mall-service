import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 系统配置
 */
@Entity('yh_system_configs')
export class ConfigEntity extends BaseEntity {
  @Index({ unique: true })
  @Column({ comment: '配置键', length: 100 })
  key: string;

  @Column({ comment: '配置值', type: 'text' })
  value: string;

  @Column({ comment: '描述', length: 500, nullable: true })
  description: string;
}
