-- Patch existing rows: ensure failed_login_attempts is never null
UPDATE users SET failed_login_attempts = 0 WHERE failed_login_attempts IS NULL;
