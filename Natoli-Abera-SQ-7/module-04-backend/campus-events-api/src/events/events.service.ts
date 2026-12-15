import { Injectable,  NotFoundException, ForbiddenException, } from '@nestjs/common';
import { Event } from './event.interface.js';
import { Session } from './session.interface.js';


@Injectable()
export class EventsService {
    private events: Event[] = [
         {
      id: 1,
      organizerId: 10,
      title: 'Campus Technology Fair',
      description: 'A technology exhibition for students.',
      location: 'Main Campus Hall',
      eventDate: '2026-12-15',
      category: 'Technology',
      isPublished: true,
    },
    {
      id: 2,
      organizerId: 20,
      title: 'Business Innovation Day',
      description: 'Students present innovative business ideas.',
      location: 'Conference Hall',
      eventDate: '2026-12-18',
      category: 'Business',
      isPublished: true,
    },
    {
      id: 3,
      organizerId: 10,
      title: 'Web Development Workshop',
      description: 'A practical web development workshop.',
      location: 'Computer Lab',
      eventDate: '2026-12-20',
      category: 'Technology',
      isPublished: true,
    },
    {
      id: 4,
      organizerId: 10,
      title: 'Student Sports Day',
      description: 'A day of student sports activities.',
      location: 'Sports Field',
      eventDate: '2026-12-22',
      category: 'Sports',
      isPublished: false,
    },
    {
      id: 5,organizerId: 10,
      title: 'Accounting Seminar',
      description: 'A seminar about modern accounting practices.',
      location: 'Room 101',
      eventDate: '2026-12-25',
      category: 'Education',
      isPublished: true,
    },
    
    ];
    private sessions: Session[] = [
  {
    id: 1,
    eventId: 1,
    title: 'Opening Ceremony',
    startsAt: '2026-12-15T09:00:00',
    endsAt: '2026-12-15T10:00:00',
    room: 'Main Hall',
  },
  {
    id: 2,
    eventId: 1,
    title: 'Web Development Workshop',
    startsAt: '2026-12-15T11:00:00',
    endsAt: '2026-12-15T13:00:00',
    room: 'Computer Lab',
  },
  {
    id: 3,
    eventId: 2,
    title: 'Business Ideas Presentation',
    startsAt: '2026-12-18T09:00:00',
    endsAt: '2026-12-18T11:00:00',
    room: 'Conference Hall',
  },
  {
    id: 4,
    eventId: 2,
    title: 'Business Networking',
    startsAt: '2026-12-18T13:00:00',
    endsAt: '2026-12-18T14:00:00',
    room: 'Conference Hall',
  },
  
];
    findAll(filters: {
  category?: string;
  location?: string;
  isPublished?: string;
  sortBy?: string;
  order?: string;
  page?: number;
limit?: number;
} = {}) {
  const filteredEvents = this.events.filter((event) => {
    const matchesCategory =
      !filters.category ||
      event.category.toLowerCase() === filters.category.toLowerCase();

    const matchesLocation =
      !filters.location ||
      event.location.toLowerCase().includes(filters.location.toLowerCase());

    const matchesPublished =
      filters.isPublished === undefined ||
      String(event.isPublished) === filters.isPublished.toLowerCase();

    return matchesCategory && matchesLocation && matchesPublished;
  });

  const sortedEvents = [...filteredEvents];

  if (filters.sortBy === 'eventDate') {
    sortedEvents.sort((a, b) =>
      a.eventDate.localeCompare(b.eventDate),
    );
  } else if (filters.sortBy === 'title') {
    sortedEvents.sort((a, b) =>
      a.title.localeCompare(b.title),
    );
  }

  if (filters.order === 'desc') {
    sortedEvents.reverse();
  }

  const page = filters.page ?? 1;
const limit = filters.limit ?? 5;

const offset = (page - 1) * limit;

const total = sortedEvents.length;

const items = sortedEvents.slice(offset, offset + limit);

const totalPages = Math.ceil(total / limit);

return {
  items,
  total,
  page,
  limit,
  totalPages,
};
}

  findUpcoming(): Event[] {
    const today = new Date().toISOString().split('T')[0];

    return this.events.filter(
      (event) => event.eventDate >= today,
    );
    
  }
  findOne(id: number): Event | undefined {
  return this.events.find((event) => event.id === id);
}
findSessionsByEventId(eventId: number): Session[] {
  return this.sessions.filter(
    (session) => session.eventId === eventId,
  );
}
findOneSession(
  eventId: number,
  sessionId: number,
): Session | undefined {
  return this.sessions.find(
    (session) =>
      session.eventId === eventId &&
      session.id === sessionId,
  );
}
create(eventData: Omit<Event, 'id'>): Event {
  const newEvent: Event = {
    id: Math.max(...this.events.map((event) => event.id)) + 1,
    ...eventData,
  };

  this.events.push(newEvent);
  return newEvent;
}
update(
  id: number,
  updateData: Partial<Omit<Event, 'id' | 'organizerId'>>,
  user: { id: number; roles: string[] },
): Event {
  const event = this.findOne(id);

  if (!event) {
    throw new NotFoundException('Event not found');
  }

  const isAdmin = user.roles.includes('ADMIN');
  const isOrganizer = user.roles.includes('ORGANIZER');

   if (!isAdmin && isOrganizer && event.organizerId !== user.id) {
    throw new NotFoundException('Event not found');
  }

  if (!isAdmin && !isOrganizer) {
    throw new ForbiddenException('You cannot update this event');
  }

  Object.assign(event, updateData);

  return event;
}

}
