import { Injectable, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, UpdateQuery } from 'mongoose';
import { City } from '../schemas/city.schema';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import {
  CACHE_KEY_CITIES_PREFIX,
  CACHE_KEY_CITIES_ROOT,
  CACHE_KEY_CITIES_TTL,
} from './cities.const';

@Injectable()
export class CitiesService {
  constructor(
    @InjectModel(City.name) private cityModel: Model<City>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async findAll(): Promise<City[]> {
    const cachedCities = await this.cacheManager.get<City[]>(
      CACHE_KEY_CITIES_ROOT,
    );
    if (cachedCities) {
      return cachedCities;
    }

    const result = await this.cityModel
      .find({ status: 1, level: 1 })
      .sort({ order: 1 })
      .lean()
      .exec();

    await this.cacheManager.set(
      CACHE_KEY_CITIES_ROOT,
      result,
      CACHE_KEY_CITIES_TTL,
    ); // 1 hour TTL
    return result;
  }

  async findByParentId(parentId: string): Promise<City[]> {
    const cacheKey = `cities:all:${parentId}`;
    const cachedCities = await this.cacheManager.get<City[]>(cacheKey);
    if (cachedCities) {
      console.log('Cities found in cache', cachedCities);
      return cachedCities;
    }

    const result = await this.cityModel
      .find({ parent_id: parentId, status: 1 })
      .sort({ order: 1 })
      .lean()
      .exec();

    await this.cacheManager.set(cacheKey, result, CACHE_KEY_CITIES_TTL); // 1 hour TTL
    return result;
  }

  async findOne(id: string): Promise<City | null> {
    return this.cityModel.findById(id).lean().exec();
  }

  private async clearCitiesCache(parentId?: string) {
    await this.cacheManager.del(CACHE_KEY_CITIES_ROOT);
    if (parentId) {
      await this.cacheManager.del(CACHE_KEY_CITIES_PREFIX + parentId);
    }
  }

  async create(createCityDto: Partial<City>): Promise<City> {
    const createdCity = new this.cityModel(createCityDto);
    const result = await createdCity.save();
    await this.clearCitiesCache(result.parent_id);
    return result;
  }

  async update(
    id: string,
    updateCityDto: UpdateQuery<City>,
  ): Promise<City | null> {
    const originalCity = await this.cityModel.findById(id).exec();
    const result = await this.cityModel
      .findByIdAndUpdate(id, updateCityDto, { new: true })
      .exec();

    // Clear both the original and new parent's cache if it changed
    await this.clearCitiesCache(originalCity?.parent_id);
    if (result && result.parent_id !== originalCity?.parent_id) {
      await this.clearCitiesCache(result.parent_id);
    }

    return result;
  }

  async remove(id: string): Promise<City | null> {
    const result = await this.cityModel.findByIdAndDelete(id).exec();
    if (result) {
      await this.clearCitiesCache(result.parent_id);
    }
    return result;
  }
}
