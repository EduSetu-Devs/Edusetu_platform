-- Consolidates the schema repairs previously performed during application startup.
-- IF NOT EXISTS keeps this safe for deployments where some repairs were already
-- applied manually or by an older application version.

ALTER TABLE `homeworks`
  ADD COLUMN IF NOT EXISTS `maxMarks` DECIMAL(8,2) NOT NULL DEFAULT 10;

ALTER TABLE `homework_submissions`
  ADD COLUMN IF NOT EXISTS `marksObtained` DECIMAL(8,2) NULL,
  ADD COLUMN IF NOT EXISTS `teacherFeedback` TEXT NULL,
  ADD COLUMN IF NOT EXISTS `gradedAt` DATETIME NULL,
  ADD COLUMN IF NOT EXISTS `gradedBy` INT NULL;

ALTER TABLE `users`
  ADD COLUMN IF NOT EXISTS `termsAcceptedAt` DATETIME NULL,
  ADD COLUMN IF NOT EXISTS `privacyAcceptedAt` DATETIME NULL,
  MODIFY COLUMN `role` ENUM('student','teacher','parent','school','admin') NOT NULL DEFAULT 'student';

ALTER TABLE `tutor_requests`
  ADD COLUMN IF NOT EXISTS `scheduledDate` DATE NULL,
  ADD COLUMN IF NOT EXISTS `startTime` TIME NULL,
  ADD COLUMN IF NOT EXISTS `endTime` TIME NULL;

ALTER TABLE `teaching_sessions`
  ADD COLUMN IF NOT EXISTS `bookingStatus` ENUM('REQUESTED','CONFIRMED','REJECTED','CANCELLED') NULL,
  ADD COLUMN IF NOT EXISTS `tutorRequestId` INT NULL,
  ADD COLUMN IF NOT EXISTS `cancellationReason` VARCHAR(500) NULL;

CREATE INDEX IF NOT EXISTS `idx_teaching_sessions_tutor_request_id`
  ON `teaching_sessions` (`tutorRequestId`);

UPDATE `teaching_sessions` ts
INNER JOIN `tutor_requests` tr ON tr.`teachingSessionId` = ts.`id`
SET ts.`tutorRequestId` = tr.`id`
WHERE ts.`tutorRequestId` IS NULL;

UPDATE `teaching_sessions`
SET `bookingStatus` = CASE WHEN `status` = 'CANCELLED' THEN 'CANCELLED' ELSE 'CONFIRMED' END
WHERE `tutorRequestId` IS NOT NULL AND `bookingStatus` IS NULL;
