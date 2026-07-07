import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, UpdateQuery } from 'mongoose';
import { City } from '../schemas/city.schema';

@Injectable()
export class CitiesService {
  constructor(@InjectModel(City.name) private cityModel: Model<City>) {}

  async findAll(): Promise<City[]> {
    return this.cityModel
      .find({ status: 1, level: 1 })
      .sort({ order: 1 })
      .exec();
  }

  async findByParentId(parentId: string): Promise<City[]> {
    return this.cityModel
      .find({ parent_id: parentId, status: 1 })
      .sort({ order: 1 })
      .exec();
  }

  async findOne(id: string): Promise<City | null> {
    return this.cityModel.findById(id).exec();
  }

  async create(createCityDto: Partial<City>): Promise<City> {
    const createdCity = new this.cityModel(createCityDto);
    return createdCity.save();
  }

  async update(
    id: string,
    updateCityDto: UpdateQuery<City>,
  ): Promise<City | null> {
    return this.cityModel
      .findByIdAndUpdate(id, updateCityDto, { new: true })
      .exec();
  }

  async remove(id: string): Promise<City | null> {
    return this.cityModel.findByIdAndDelete(id).exec();
  }
}
