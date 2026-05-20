import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CitiesService } from './cities.service';

@Controller()
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @MessagePattern({ cmd: 'get_all_cities' })
  async findAll(@Payload() data: any) {
    if (data.parentId) {
      return this.citiesService.findByParentId(data.parentId);
    }
    return this.citiesService.findAll();
  }

  @MessagePattern({ cmd: 'get_city_by_id' })
  async findOne(@Payload() id: string) {
    return this.citiesService.findOne(id);
  }

  @MessagePattern({ cmd: 'create_city' })
  async create(@Payload() createCityDto: any) {
    return this.citiesService.create(createCityDto);
  }

  @MessagePattern({ cmd: 'update_city' })
  async update(@Payload() data: any) {
    return this.citiesService.update(data.id, data.updateCityDto);
  }

  @MessagePattern({ cmd: 'remove_city' })
  async remove(@Payload() id: string) {
    return this.citiesService.remove(id);
  }
}
