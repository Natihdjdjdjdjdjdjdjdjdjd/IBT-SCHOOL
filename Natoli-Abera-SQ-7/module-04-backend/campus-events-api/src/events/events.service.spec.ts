import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from './events.service.js';

describe('EventsService', () => {
  let service: EventsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EventsService],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });
  it('should allow ADMIN to update any event', () => {
  const admin = {
    id: 99,
    roles: ['ADMIN'],
  };

  const updatedEvent = service.update(
    1,
    { title: 'Admin Updated Event' },
    admin,
  );

  expect(updatedEvent.title).toBe('Admin Updated Event');
});

it('should allow ORGANIZER to update their own event', () => {
  const organizer = {
    id: 10,
    roles: ['ORGANIZER'],
  };

  const updatedEvent = service.update(
    1,
    { title: 'Organizer Updated Event' },
    organizer,
  );

  expect(updatedEvent.title).toBe('Organizer Updated Event');
  expect(updatedEvent.organizerId).toBe(10);
});

it('should prevent ORGANIZER from updating another organizer event', () => {
  const organizer = {
    id: 10,
    roles: ['ORGANIZER'],
  };

  expect(() =>
    service.update(
      2,
      { title: 'Unauthorized Update' },
      organizer,
    ),
  ).toThrow(NotFoundException);
});

it('should prevent STUDENT from updating an event', () => {
  const student = {
    id: 30,
    roles: ['STUDENT'],
  };

  expect(() =>
    service.update(
      1,
      { title: 'Student Unauthorized Update' },
      student,
    ),
  ).toThrow(ForbiddenException);
});

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
