import { BaseEntity } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 商品图片
 */
@Entity('yh_goods_images')
export class GoodsImageEntity extends BaseEntity {
  @Index()
  @Column({ comment: '商品ID' })
  goodsId: number;

  @Column({ comment: '图片URL', length: 500 })
  imageUrl: string;

  @Column({ comment: '排序', default: 0 })
  sort: number;
}
