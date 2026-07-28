import { Injectable, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, UpdateQuery } from 'mongoose';
import { Category } from './category.schema';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import {
  CACHE_KEY_CATEGORIES_PREFIX,
  CACHE_KEY_CATEGORIES_ROOT,
  CACHE_KEY_CATEGORIES_TTL,
} from './categories.consts';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<Category>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async findAll(): Promise<Category[]> {
    const cachedCategories = await this.cacheManager.get<Category[]>(
      CACHE_KEY_CATEGORIES_ROOT,
    );
    if (cachedCategories) {
      return cachedCategories;
    }

    const result = await this.categoryModel.find({ status: 1 }).lean().exec();

    await this.cacheManager.set(
      CACHE_KEY_CATEGORIES_ROOT,
      result,
      CACHE_KEY_CATEGORIES_TTL,
    );
    return result;
  }

  async findByParentId(parentId: string): Promise<Category[]> {
    const cacheKey = `${CACHE_KEY_CATEGORIES_PREFIX}${parentId}`;
    const cachedCategories = await this.cacheManager.get<Category[]>(cacheKey);
    if (cachedCategories) {
      return cachedCategories;
    }

    const result = await this.categoryModel
      .find({ parent_id: parentId, status: 1 })
      .lean()
      .exec();

    await this.cacheManager.set(cacheKey, result, CACHE_KEY_CATEGORIES_TTL); // 1 hour TTL
    return result;
  }

  async findOne(id: string): Promise<Category | null> {
    return this.categoryModel.findById(id).lean().exec();
  }

  private async clearCategoriesCache(parentId?: string) {
    await this.cacheManager.del(CACHE_KEY_CATEGORIES_ROOT);
    if (parentId) {
      await this.cacheManager.del(`${CACHE_KEY_CATEGORIES_PREFIX}${parentId}`);
    }
  }

  async create(createCategoryDto: Partial<Category>): Promise<Category> {
    const createdCategory = new this.categoryModel(createCategoryDto);
    const result = await createdCategory.save();
    await this.clearCategoriesCache(result.parent_id);
    return result;
  }

  async update(
    id: string,
    updateCategoryDto: UpdateQuery<Category>,
  ): Promise<Category | null> {
    const originalCategory = await this.categoryModel.findById(id).exec();
    const result = await this.categoryModel
      .findByIdAndUpdate(id, updateCategoryDto, { new: true })
      .exec();

    // Clear both the original and new parent's cache if it changed
    await this.clearCategoriesCache(originalCategory?.parent_id);
    if (result && result.parent_id !== originalCategory?.parent_id) {
      await this.clearCategoriesCache(result.parent_id);
    }

    return result;
  }

  async remove(id: string): Promise<Category | null> {
    const result = await this.categoryModel.findByIdAndDelete(id).exec();
    if (result) {
      await this.clearCategoriesCache(result.parent_id);
    }
    return result;
  }
}
