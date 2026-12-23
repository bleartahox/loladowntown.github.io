-- Lola Downtown: contact form messages (MySQL / MariaDB)
-- Run once, e.g. in phpMyAdmin → SQL, or: mysql -u root -p < schema.sql

CREATE DATABASE IF NOT EXISTS lola_downtown
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lola_downtown;

CREATE TABLE IF NOT EXISTS contact_messages (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(190)  NOT NULL,
  phone       VARCHAR(40)   NULL,
  message     TEXT          NOT NULL,
  language    CHAR(2)       NOT NULL DEFAULT 'sq',
  ip_hash     CHAR(64)      NULL,          -- SHA-256 of the IP + salt, never the raw IP
  email_sent  TINYINT(1)    NOT NULL DEFAULT 0,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_created (created_at),
  INDEX idx_ip_time (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
