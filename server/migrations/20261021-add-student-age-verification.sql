ALTER TABLE `student_profiles`
  ADD COLUMN IF NOT EXISTS `ageVerificationStatus` ENUM('unverified', 'pending', 'verified', 'rejected') NOT NULL DEFAULT 'unverified',
  ADD COLUMN IF NOT EXISTS `ageVerifiedAt` DATETIME NULL,
  ADD COLUMN IF NOT EXISTS `ageVerifiedByUserId` INT NULL;

SET @age_verifier_fk_exists = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = DATABASE()
    AND TABLE_NAME = 'student_profiles'
    AND CONSTRAINT_NAME = 'fk_student_profiles_age_verified_by_user'
);
SET @age_verifier_fk_sql = IF(
  @age_verifier_fk_exists = 0,
  'ALTER TABLE `student_profiles` ADD CONSTRAINT `fk_student_profiles_age_verified_by_user` FOREIGN KEY (`ageVerifiedByUserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE',
  'SELECT 1'
);
PREPARE age_verifier_fk_statement FROM @age_verifier_fk_sql;
EXECUTE age_verifier_fk_statement;
DEALLOCATE PREPARE age_verifier_fk_statement;
