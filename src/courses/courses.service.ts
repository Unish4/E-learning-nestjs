import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { QueryCoursesDto } from './dto/query-courses.dto.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryCoursesDto) {
    const { page = 1, limit = 10, search, published } = query;
    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (published !== undefined) where.published = published;

    const [items, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          instructor: { select: { id: true, name: true, email: true } },
          _count: {
            select: { lessons: true, enrollments: true, reviews: true },
          },
        },
      }),
      this.prisma.course.count({ where }),
    ]);
    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        instructor: { select: { id: true, name: true, email: true } },
        lessons: { orderBy: { order: 'asc' } },
        _count: { select: { enrollments: true, reviews: true } },
      },
    });
    if (!course) throw new NotFoundException(`Course ${id} not found`);
    return course;
  }

  async create(dto: CreateCourseDto, instructorId: number) {
    return this.prisma.course.create({
      data: { ...dto, published: dto.published ?? false, instructorId },
      include: {
        instructor: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async update(id: number, dto: UpdateCourseDto, instructorId: number) {
    await this.assertOwner(id, instructorId);
    return this.prisma.course.update({
      where: { id },
      data: dto,
      include: {
        instructor: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async remove(id: number, instructorId: number) {
    await this.assertOwner(id, instructorId);
    await this.prisma.course.delete({
      where: { id },
    });
    return { deleted: true };
  }

  private async assertOwner(id: number, instructorId: number) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException(`Course ${id} not found`);
    if (course.instructorId !== instructorId) {
      throw new ForbiddenException('Not your course');
    }
  }
}
