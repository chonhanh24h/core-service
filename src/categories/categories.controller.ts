import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CategoriesService } from './categories.service';
import { Category } from '../schemas/category.schema';
import { UpdateQuery } from 'mongoose';

@Controller()
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @MessagePattern({ cmd: 'get_all_categories' })
  async findAll(@Payload() data: { parentId?: string }) {
    if (data?.parentId) {
      return this.categoriesService.findByParentId(data.parentId);
    }
    return this.categoriesService.findAll();
  }

  @MessagePattern({ cmd: 'get_category_by_id' })
  async findOne(@Payload() id: string) {
    return this.categoriesService.findOne(id);
  }

  @MessagePattern({ cmd: 'create_category' })
  async create(@Payload() createCategoryDto: Partial<Category>) {
    return this.categoriesService.create(createCategoryDto);
  }

  @MessagePattern({ cmd: 'update_category' })
  async update(
    @Payload() data: { id: string; updateCategoryDto: UpdateQuery<Category> },
  ) {
    return this.categoriesService.update(data.id, data.updateCategoryDto);
  }

  @MessagePattern({ cmd: 'remove_category' })
  async remove(@Payload() id: string) {
    return this.categoriesService.remove(id);
  }
}
