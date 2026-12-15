import { Controller, Get, Param, NotFoundException,Post,Body,Query,BadRequestException,Req,Patch,ParseIntPipe, } from '@nestjs/common';
import { EventsService } from './events.service.js';
import { Event } from './event.interface.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UpdateEventDto } from './dto/update-event.dto.js';


@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService){}
  @Patch(':id')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'ORGANIZER')
update(
  @Param('id', ParseIntPipe) id: number,
  @Body() body: UpdateEventDto,
  @Req() req: Request & {
    user: {
      id: number;
      email: string;
      roles: string[];
    };
  },
) {
  return this.eventsService.update(id, body, req.user);
}

@Get()
findAll(
  @Query('category') category?: string,
  @Query('location') location?: string,
  @Query('isPublished') isPublished?: string,
  @Query('sortBy') sortBy?: string,
  @Query('order') order?: string,
  @Query('page') page?: string,
  @Query('limit') limit?: string,
) {
  if (page !== undefined && (!/^\d+$/.test(page) || Number(page) < 1)) {
  throw new BadRequestException('Page must be a positive integer');
}

if (limit !== undefined && (!/^\d+$/.test(limit) || Number(limit) < 1)) {
  throw new BadRequestException('Limit must be a positive integer');
}

if (sortBy && !['eventDate', 'title'].includes(sortBy)) {
  throw new BadRequestException('Invalid sortBy value');
}

if (order && !['asc', 'desc'].includes(order)) {
  throw new BadRequestException('Invalid order value');
}

if (isPublished !== undefined && !['true', 'false'].includes(isPublished.toLowerCase())) {
  throw new BadRequestException('isPublished must be true or false');
}
  return this.eventsService.findAll({
    category,
    location,
    isPublished,
    sortBy,
    order,
    page: page ? parseInt(page) : undefined,
    limit: limit ? parseInt(limit) : undefined,
  });
}
  

  @Get('upcoming')
  findUpcoming() {
    return this.eventsService.findUpcoming();
  }
  @Get(':id')
findOne(@Param('id') id: string) {
  const event = this.eventsService.findOne(Number(id));

  if (!event) {
    throw new NotFoundException('Event not found');
  }

  return event;
}
@Get(':id/sessions')
findSessions(@Param('id') id: string) {
  const event = this.eventsService.findOne(Number(id));

  if (!event) {
    throw new NotFoundException('Event not found');
  }

  return this.eventsService.findSessionsByEventId(Number(id));
}
@Get(':id/sessions/:sessionId')
findOneSession(
  @Param('id') id: string,
  @Param('sessionId') sessionId: string,
) {
  const eventId = Number(id);
  const session = this.eventsService.findOneSession(
    eventId,
    Number(sessionId),
  );

  if (!this.eventsService.findOne(eventId) || !session) {
    throw new NotFoundException('Event or session not found');
  }

  return session;
}

@Post()
@UseGuards(JwtAuthGuard)
@Roles('ADMIN', 'ORGANIZER')

create(
  @Body() body: CreateEventDto,
  @Req() req: Request & {
    user: {
      id: number;
      email: string;
      roles: string[];
    };
  },
) {
  return this.eventsService.create({
    ...body,
    organizerId: req.user.id,
  });
}
  
}