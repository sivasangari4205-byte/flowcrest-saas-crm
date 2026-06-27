import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiKey } from './entities/api-key.entity';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import * as crypto from 'crypto';

@Injectable()
export class ApiKeysService {
  constructor(
    @InjectRepository(ApiKey) private apiKeyRepo: Repository<ApiKey>,
  ) {}

  private hash(key: string): string {
    return crypto.createHash('sha256').update(key).digest('hex');
  }

  async findAll(organizationId: string): Promise<ApiKey[]> {
    return this.apiKeyRepo.find({ where: { organizationId }, order: { createdAt: 'DESC' } });
  }

  async create(dto: CreateApiKeyDto, userId: string, organizationId: string): Promise<{ key: string; record: ApiKey }> {
    const rawKey = `fc_live_${crypto.randomBytes(24).toString('hex')}`;
    const keyHash = this.hash(rawKey);
    const keyPrefix = rawKey.slice(0, 15);

    const record = this.apiKeyRepo.create({
      name: dto.name,
      keyHash,
      keyPrefix,
      scopes: dto.scopes || ['customers:read', 'pipeline:read', 'tickets:read'],
      createdById: userId,
      organizationId,
    });
    await this.apiKeyRepo.save(record);

    return { key: rawKey, record }; // return full key ONCE
  }

  async revoke(id: string, organizationId: string): Promise<{ message: string }> {
    const key = await this.apiKeyRepo.findOne({ where: { id, organizationId } });
    if (!key) throw new NotFoundException('API key not found');
    key.isActive = false;
    await this.apiKeyRepo.save(key);
    return { message: 'API key revoked' };
  }

  async remove(id: string, organizationId: string): Promise<{ message: string }> {
    const key = await this.apiKeyRepo.findOne({ where: { id, organizationId } });
    if (!key) throw new NotFoundException('API key not found');
    await this.apiKeyRepo.remove(key);
    return { message: 'API key deleted' };
  }

  /** Used by the API gateway to validate incoming API key requests */
  async validate(rawKey: string): Promise<ApiKey> {
    const keyHash = this.hash(rawKey);
    const key = await this.apiKeyRepo.findOne({ where: { keyHash, isActive: true } });
    if (!key) throw new UnauthorizedException('Invalid or revoked API key');
    key.requestCount += 1;
    key.lastUsedAt = new Date();
    await this.apiKeyRepo.save(key);
    return key;
  }

  async getStats(organizationId: string) {
    const keys = await this.findAll(organizationId);
    return {
      total: keys.length,
      active: keys.filter(k => k.isActive).length,
      totalRequests: keys.reduce((sum, k) => sum + k.requestCount, 0),
      keys,
    };
  }
}
