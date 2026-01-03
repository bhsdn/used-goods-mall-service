import { BaseEntity, transformerTime } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 商家认证
 */
@Entity('yh_merchant_certifications')
export class MerchantEntity extends BaseEntity {
  @Index({ unique: true })
  @Column({ comment: '用户ID' })
  userId: number;

  @Column({ comment: '公司名称', length: 100 })
  companyName: string;

  @Column({ comment: '营业执照号', length: 50 })
  licenseNo: string;

  @Column({ comment: '营业执照图片', length: 255 })
  licenseImage: string;

  @Column({ comment: '联系人', length: 50 })
  contactName: string;

  @Column({ comment: '联系电话', length: 20 })
  contactPhone: string;

  @Column({
    comment: '状态',
    type: 'smallint',
    default: 0,
    dict: ['待审核', '通过', '拒绝'],
  })
  status: number;

  @Column({ comment: '拒绝原因', length: 255, nullable: true })
  rejectReason: string;

  @Column({
    comment: '到期时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  expireTime: Date;
}
