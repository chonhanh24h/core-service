import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CitiesService } from './cities.service';
import { City } from '../schemas/city.schema';
import { UpdateQuery } from 'mongoose';

@Controller()
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @MessagePattern({ cmd: 'get_all_cities' })
  async findAll(@Payload() data: { parentId?: string }) {
    if (data?.parentId) {
      return this.citiesService.findByParentId(data.parentId);
    }
    return this.citiesService.findAll();
  }

  @MessagePattern({ cmd: 'get_city_by_id' })
  async findOne(@Payload() id: string) {
    return this.citiesService.findOne(id);
  }

  @MessagePattern({ cmd: 'create_city' })
  async create(@Payload() createCityDto: Partial<City>) {
    return this.citiesService.create(createCityDto);
  }

  @MessagePattern({ cmd: 'update_city' })
  async update(
    @Payload() data: { id: string; updateCityDto: UpdateQuery<City> },
  ) {
    return this.citiesService.update(data.id, data.updateCityDto);
  }

  @MessagePattern({ cmd: 'remove_city' })
  async remove(@Payload() id: string) {
    return this.citiesService.remove(id);
  }
}
