import { TimetableEntry, Notice, Task, AttendanceSubject } from '@/types';
import { generateId } from './storage';

export function getSeedTimetable(userId: string): TimetableEntry[] {
  return [
    { id: generateId(), day: 'Monday', startTime: '09:00', endTime: '10:00', subject: 'Data Structures', room: 'Room 201', faculty: 'Dr. Sharma', userId },
    { id: generateId(), day: 'Monday', startTime: '11:00', endTime: '12:00', subject: 'Web Development', room: 'Lab 3', faculty: 'Prof. Gupta', userId },
    { id: generateId(), day: 'Monday', startTime: '01:00', endTime: '02:00', subject: 'DBMS', room: 'Room 105', faculty: 'Dr. Patel', userId },
    { id: generateId(), day: 'Monday', startTime: '03:00', endTime: '04:00', subject: 'Software Engineering', room: 'Room 202', faculty: 'Prof. Singh', userId },
    { id: generateId(), day: 'Tuesday', startTime: '09:00', endTime: '10:00', subject: 'Computer Networks', room: 'Room 301', faculty: 'Dr. Kumar', userId },
    { id: generateId(), day: 'Tuesday', startTime: '11:00', endTime: '12:00', subject: 'Data Structures', room: 'Lab 2', faculty: 'Dr. Sharma', userId },
    { id: generateId(), day: 'Tuesday', startTime: '01:00', endTime: '02:00', subject: 'Mathematics III', room: 'Room 101', faculty: 'Dr. Verma', userId },
    { id: generateId(), day: 'Wednesday', startTime: '09:00', endTime: '10:00', subject: 'Web Development', room: 'Lab 3', faculty: 'Prof. Gupta', userId },
    { id: generateId(), day: 'Wednesday', startTime: '11:00', endTime: '12:00', subject: 'DBMS', room: 'Room 105', faculty: 'Dr. Patel', userId },
    { id: generateId(), day: 'Wednesday', startTime: '02:00', endTime: '03:00', subject: 'Software Engineering', room: 'Room 202', faculty: 'Prof. Singh', userId },
    { id: generateId(), day: 'Thursday', startTime: '09:00', endTime: '10:00', subject: 'Data Structures', room: 'Room 201', faculty: 'Dr. Sharma', userId },
    { id: generateId(), day: 'Thursday', startTime: '11:00', endTime: '12:00', subject: 'Computer Networks', room: 'Lab 1', faculty: 'Dr. Kumar', userId },
    { id: generateId(), day: 'Thursday', startTime: '01:00', endTime: '02:00', subject: 'Mathematics III', room: 'Room 101', faculty: 'Dr. Verma', userId },
    { id: generateId(), day: 'Friday', startTime: '09:00', endTime: '10:00', subject: 'Web Development', room: 'Lab 3', faculty: 'Prof. Gupta', userId },
    { id: generateId(), day: 'Friday', startTime: '11:00', endTime: '12:00', subject: 'DBMS', room: 'Room 105', faculty: 'Dr. Patel', userId },
    { id: generateId(), day: 'Friday', startTime: '02:00', endTime: '04:00', subject: 'Software Engineering', room: 'Room 202', faculty: 'Prof. Singh', userId },
    { id: generateId(), day: 'Saturday', startTime: '09:00', endTime: '10:00', subject: 'Data Structures', room: 'Lab 2', faculty: 'Dr. Sharma', userId },
    { id: generateId(), day: 'Saturday', startTime: '11:00', endTime: '12:00', subject: 'Computer Networks', room: 'Room 301', faculty: 'Dr. Kumar', userId },
  ];
}

export function getSeedNotices(): Notice[] {
  return [
    {
      id: generateId(),
      title: 'Internal Hackathon Registration Open',
      content: 'The annual internal hackathon is now open for registration. Teams of 2-4 members can participate. Last date to register is July 5th. Prizes worth ₹50,000 to be won! Register through the college portal.',
      date: new Date().toISOString(),
      author: 'Admin',
      category: 'event',
      pinned: true,
    },
    {
      id: generateId(),
      title: 'Department Meeting on Friday',
      content: 'All students of the Computer Science department are required to attend the department meeting on Friday at 2:00 PM in the auditorium. Attendance is mandatory.',
      date: new Date(Date.now() - 86400000).toISOString(),
      author: 'HOD - CS Department',
      category: 'academic',
      pinned: false,
    },
    {
      id: generateId(),
      title: 'Mid-Semester Examination Schedule Released',
      content: 'The mid-semester examination schedule has been released. Exams will begin from July 15th. Students are advised to check the schedule on the college website and prepare accordingly.',
      date: new Date(Date.now() - 172800000).toISOString(),
      author: 'Examination Cell',
      category: 'exam',
      pinned: true,
    },
    {
      id: generateId(),
      title: 'Library Hours Extended',
      content: 'The college library will have extended hours from 8 AM to 10 PM during the examination period. Students are encouraged to make use of the facility.',
      date: new Date(Date.now() - 259200000).toISOString(),
      author: 'Library Committee',
      category: 'general',
      pinned: false,
    },
    {
      id: generateId(),
      title: 'Workshop on Cloud Computing',
      content: 'A 2-day workshop on Cloud Computing with AWS will be conducted on July 10-11. Interested students can register through their class representatives. Limited seats available.',
      date: new Date(Date.now() - 345600000).toISOString(),
      author: 'Tech Club',
      category: 'event',
      pinned: false,
    },
  ];
}

export function getSeedTasks(userId: string): Task[] {
  const now = Date.now();
  return [
    {
      id: generateId(),
      title: 'DBMS Assignment',
      description: 'Complete ER diagram and normalization exercises for Chapter 5.',
      dueDate: new Date(now + 2 * 86400000).toISOString(),
      priority: 'high',
      completed: false,
      createdAt: new Date().toISOString(),
      userId,
    },
    {
      id: generateId(),
      title: 'Web Project',
      description: 'Build a responsive landing page using HTML, CSS, and JavaScript.',
      dueDate: new Date(now + 5 * 86400000).toISOString(),
      priority: 'high',
      completed: false,
      createdAt: new Date().toISOString(),
      userId,
    },
    {
      id: generateId(),
      title: 'Lab Record',
      description: 'Complete Data Structures lab record up to experiment 8.',
      dueDate: new Date(now + 3 * 86400000).toISOString(),
      priority: 'medium',
      completed: false,
      createdAt: new Date().toISOString(),
      userId,
    },
    {
      id: generateId(),
      title: 'Math Assignment',
      description: 'Solve practice problems from Chapter 7 - Probability and Statistics.',
      dueDate: new Date(now + 1 * 86400000).toISOString(),
      priority: 'medium',
      completed: true,
      createdAt: new Date(now - 86400000).toISOString(),
      userId,
    },
    {
      id: generateId(),
      title: 'Seminar Presentation',
      description: 'Prepare slides for seminar on Machine Learning applications.',
      dueDate: new Date(now + 7 * 86400000).toISOString(),
      priority: 'low',
      completed: false,
      createdAt: new Date().toISOString(),
      userId,
    },
  ];
}

export function getSeedAttendanceSubjects(userId: string): AttendanceSubject[] {
  return [
    { id: generateId(), name: 'Data Structures', totalClasses: 30, attendedClasses: 26, userId },
    { id: generateId(), name: 'Web Development', totalClasses: 25, attendedClasses: 22, userId },
    { id: generateId(), name: 'DBMS', totalClasses: 28, attendedClasses: 23, userId },
    { id: generateId(), name: 'Software Engineering', totalClasses: 22, attendedClasses: 19, userId },
    { id: generateId(), name: 'Computer Networks', totalClasses: 20, attendedClasses: 16, userId },
    { id: generateId(), name: 'Mathematics III', totalClasses: 24, attendedClasses: 21, userId },
  ];
}
