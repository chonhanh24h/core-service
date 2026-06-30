import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class City extends Document {
  @Prop()
  parent_id: string;

  @Prop()
  name: string;

  @Prop()
  alias: string;

  @Prop({ default: 10 })
  order: number;

  @Prop({ default: 1 })
  level: number; // 0: Danh mục gốc | n: Danh mục bậc n (n là số nguyên dương)

  @Prop({ default: 1 })
  status: number; // 1: active | 0: inactive
}

export const CitySchema = SchemaFactory.createForClass(City);

CitySchema.index({ status: 1, level: 1, order: 1 });
CitySchema.index({ parent_id: 1, status: 1, order: 1 });
