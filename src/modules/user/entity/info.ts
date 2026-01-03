import { BaseEntity, transformerTime } from '../../base/entity/base';
import { Column, Entity, Index } from 'typeorm';

/**
 * 用户信息
 */
@Entity('user_info')
export class UserInfoEntity extends BaseEntity {
  @Index({ unique: true })
  @Column({ comment: '登录唯一ID', nullable: true })
  unionid: string;

  @Column({ comment: '头像', nullable: true })
  avatarUrl: string;

  @Column({ comment: '昵称', nullable: true })
  nickName: string;

  @Index({ unique: true })
  @Column({ comment: '手机号', nullable: true })
  phone: string;

  @Column({ comment: '性别', dict: ['未知', '男', '女'], default: 0 })
  gender: number;

  @Column({ comment: '状态', dict: ['禁用', '正常', '已注销'], default: 1 })
  status: number;

  @Column({ comment: '登录方式', dict: ['小程序', '公众号', 'H5'], default: 0 })
  loginType: number;

  @Column({ comment: '密码', nullable: true })
  password: string;

  @Column({ comment: '介绍', type: 'text', nullable: true })
  description: string;

  // ========== 二手商城扩展字段 ==========

  @Column({ comment: '省', nullable: true })
  province: string;

  @Column({ comment: '市', nullable: true })
  city: string;

  @Column({ comment: '区', nullable: true })
  district: string;

  @Column({ comment: '是否实名认证', default: false })
  isVerified: boolean;

  @Column({ comment: '真实姓名', nullable: true })
  realName: string;

  @Column({ comment: '身份证号', nullable: true })
  idCard: string;

  @Column({ comment: '封禁原因', nullable: true })
  banReason: string;

  @Column({
    comment: '封禁时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  banTime: Date;

  @Column({
    comment: '注册时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  registerTime: Date;

  @Column({
    comment: '最后登录时间',
    type: 'varchar',
    nullable: true,
    transformer: transformerTime,
  })
  lastLoginTime: Date;
}
