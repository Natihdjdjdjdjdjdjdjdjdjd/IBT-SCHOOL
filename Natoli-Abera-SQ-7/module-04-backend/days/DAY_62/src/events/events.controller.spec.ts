import { Test, TestingModule } from '@nestjs/testing';
import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';
import { vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { Request } from 'express';

describe('EventsController', () => {
  let controller: EventsController;
  it('should return all events', () => {
  const mockResult = {
    items: [],
    total: 0,
    page: 1,
    limit: 5,
    totalPages: 0,
  };

  mockEventsService.findAll.mockReturnValue(mockResult);

  expect(controller.findAll()).toEqual(mockResult);
  expect(mockEventsService.findAll).toHaveBeenCalled();
});
it('should return upcoming events', () => {
  const mockResult = [
    {
      id: 1,
      title: 'Campus Technology Fair',
      description: 'A technology event',
      location: 'Main Hall',
      eventDate: '2026-12-15',
      category: 'Technology',
      isPublished: true,
    },
  ];

  mockEventsService.findUpcoming.mockReturnValue(mockResult);

  expect(controller.findUpcoming()).toEqual(mockResult);
  expect(mockEventsService.findUpcoming).toHaveBeenCalled();
});
it('should return one event', () => {
  const mockEvent = {
    id: 1,
    title: 'Campus Technology Fair',
    description: 'A technology event',
    location: 'Main Hall',
    eventDate: '2026-12-15',
    category: 'Technology',
    isPublished: true,
  };

  mockEventsService.findOne.mockReturnValue(mockEvent);

  expect(controller.findOne('1')).toEqual(mockEvent);
  expect(mockEventsService.findOne).toHaveBeenCalledWith(1);
});
it('should throw NotFoundException when event does not exist', () => {
  mockEventsService.findOne.mockReturnValue(undefined);

  expect(() => controller.findOne('999')).toThrow(NotFoundException);
});

it('should return sessions for an event', () => {
  mockEventsService.findOne.mockReturnValue({
  id: 1,
  title: 'Campus Technology Fair',
  description: 'A technology event',
  location: 'Main Hall',
  eventDate: '2026-12-15',
  category: 'Technology',
  isPublished: true,
});
  const mockSessions = [
    {
      id: 1,
      eventId: 1,
      title: 'Opening Ceremony',
      startsAt: '09:00',
      endsAt: '10:00',
      room: 'Main Hall',
    },
  ];

  mockEventsService.findSessionsByEventId.mockReturnValue(mockSessions);

  expect(controller.findSessions('1')).toEqual(mockSessions);

  expect(mockEventsService.findSessionsByEventId).toHaveBeenCalledWith(1);
});

 const mockEventsService = {
  findAll: vi.fn(),
  findUpcoming: vi.fn(),
  findOne: vi.fn(),
  findSessionsByEventId: vi.fn(),
  findOneSession: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [
        {
          provide: EventsService,
          useValue: mockEventsService,
        },
      ],
    }).compile();

    controller = module.get<EventsController>(EventsController);
  });

  it('should return one session', () => {
  const mockSession = {
    id: 1,
    eventId: 1,
    title: 'Opening Ceremony',
    startsAt: '09:00',
    endsAt: '10:00',
    room: 'Main Hall',
  };

  mockEventsService.findOneSession.mockReturnValue(mockSession);

  mockEventsService.findOne.mockReturnValue({
    id: 1,
    title: 'Campus Technology Fair',
    description: 'A technology event',
    location: 'Main Hall',
    eventDate: '2026-12-15',
    category: 'Technology',
    isPublished: true,
  });

  expect(controller.findOneSession('1', '1')).toEqual(mockSession);

  expect(mockEventsService.findOneSession).toHaveBeenCalledWith(1, 1);
});
it('should create a new event', () => {
  const newEvent = {
    id: 6,
    title: 'Cybersecurity Awareness Day',
    description: 'Learn about cybersecurity',
    location: 'Main Hall',
    eventDate: '2026-12-30',
    category: 'Technology',
    isPublished: true,
    organizerId: 10,
  };

  const eventData = {
    title: 'Cybersecurity Awareness Day',
    description: 'Learn about cybersecurity',
    location: 'Main Hall',
    eventDate: '2026-12-30',
    category: 'Technology',
    isPublished: true,
  };

  mockEventsService.create.mockReturnValue(newEvent);

 
const mockRequest = {
  user: {
    id: 10,
    email: 'organizer@example.com',
    roles: ['ORGANIZER'],
  },
} as Request & {
  user: {
    id: number;
    email: string;
    roles: string[];
  };
};

expect(controller.create(eventData, mockRequest)).toEqual(newEvent);
  expect(mockEventsService.create).toHaveBeenCalledWith({
    ...eventData,
    organizerId: 10,
  });
});
it('should throw NotFoundException when session does not exist', () => {
  mockEventsService.findOne.mockReturnValue({
    id: 1,
    title: 'Campus Technology Fair',
    description: 'A technology event',
    location: 'Main Hall',
    eventDate: '2026-12-15',
    category: 'Technology',
    isPublished: true,
  });

  mockEventsService.findOneSession.mockReturnValue(undefined);

  expect(() => controller.findOneSession('1', '999'))
    .toThrow(NotFoundException);
});

it('should update an event', () => {
  const updateData = {
    title: 'Updated Technology Fair',
  };

  const updatedEvent = {
    id: 1,
    title: 'Updated Technology Fair',
    description: 'A technology event',
    location: 'Main Hall',
    eventDate: '2026-12-15',
    category: 'Technology',
    isPublished: true,
    organizerId: 10,
  };

  const mockRequest = {
    user: {
      id: 10,
      email: 'organizer@example.com',
      roles: ['ORGANIZER'],
    },
  } as Request & {
    user: {
      id: number;
      email: string;
      roles: string[];
    };
  };

  mockEventsService.update.mockReturnValue(updatedEvent);

  expect(
    controller.update(1, updateData, mockRequest),
  ).toEqual(updatedEvent);

  expect(mockEventsService.update).toHaveBeenCalledWith(
    1,
    updateData,
    mockRequest.user,
  );
});



  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});