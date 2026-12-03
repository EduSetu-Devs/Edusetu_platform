# Models Directory

This directory contains the EduSetu Sequelize models for MySQL-compatible
databases. Each model owns field validation, indexes, and database metadata;
`index.js` declares associations between models.

- `User.js` - Base user model (Admin, Teacher, Student, Parent)
- `Class.js`, `Section.js`, and `Subject.js` - Academic structure
- `Message.js` - Direct and group communications
- `Attendance.js` - Daily student attendance tracking
- `Homework.js` and `HomeworkSubmission.js` - Homework and grading
- `TutorProfile.js`, `TutorSubject.js`, and `TutorAvailability.js` - Tutor marketplace
- `TeachingSession.js` and related models - Live teaching sessions
- AI models - Chat history, safety logs, cache entries, and usage quotas

Schema changes must be introduced through SQL migrations in `server/migrations`.
The model definitions and migrations should be updated together.
