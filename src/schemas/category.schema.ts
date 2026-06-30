import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Category extends Document {
  @Prop()
  parent_id: string;

  @Prop()
  name: string;

  @Prop()
  alias: string;

  @Prop()
  image: string;

  @Prop({ default: 1 })
  level: number; // 0: Danh mục gốc | n: Danh mục bậc n (n là số nguyên dương)

  @Prop({ type: [String], default: [] })
  tag: string[];

  @Prop({ default: 1 })
  status: number; // 1: active | 0: inactive
}

export const CategorySchema = SchemaFactory.createForClass(Category);

CategorySchema.index({ status: 1 });
CategorySchema.index({ parent_id: 1, status: 1 });
