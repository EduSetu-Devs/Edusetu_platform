/**
 * Facade re-exporting segregated Teacher domain services (Interface Segregation Principle).
 * Existing consumers can continue importing from `./teacherService`, while newer modules
 * can depend directly on focused sub-services under `./teacher/*`.
 */
export * from './teacher/profileService';
export * from './teacher/sessionService';
export * from './teacher/rosterService';
export * from './teacher/attendanceService';
export * from './teacher/homeworkService';
export * from './teacher/marksService';
