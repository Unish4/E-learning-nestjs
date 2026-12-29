import { CreateCourseDto } from "./create-course.dto.js";
import { PartialType } from '@nestjs/mapped-types';

export class UpdateCourseDto extends PartialType(CreateCourseDto) {}