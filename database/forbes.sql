-- ============================================================
-- Forbes News Portal - Complete MySQL Database Schema (13 Tables)
-- Matches Florida 24 production schema for local XAMPP MySQL
-- Import in phpMyAdmin -> SQL or Import tab (creates `forbes_news`)
-- ============================================================

CREATE DATABASE IF NOT EXISTS `forbes_news`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `forbes_news`;

-- ------------------------------------------------------------
-- 1. users (Readers, Writers, Staff Writers, Contributors, Admins)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) DEFAULT NULL,
  `first_name` VARCHAR(100) DEFAULT NULL,
  `last_name` VARCHAR(100) DEFAULT NULL,
  `zip_code` VARCHAR(20) DEFAULT NULL,
  `age_verified` TINYINT(1) DEFAULT 0,
  `newsletters` TEXT DEFAULT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'reader',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `avatar_url` MEDIUMTEXT DEFAULT NULL,
  `is_held` TINYINT(1) NOT NULL DEFAULT 0,
  `hold_reason` VARCHAR(255) DEFAULT '',
  `hold_released_at` DATETIME DEFAULT NULL,
  `quota_reset_at` DATETIME DEFAULT NULL,
  `hold_week` INT(11) DEFAULT NULL,
  `released_at_count` INT(11) DEFAULT NULL,
  `reminder_sent_week` INT(11) DEFAULT NULL,
  `missed_quota_checked_week` INT(11) DEFAULT NULL,
  `blocked_at` DATETIME DEFAULT NULL,
  `blocked_by` VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. articles (Every story drafted, submitted, published, rejected, trashed)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `articles` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `writer_email` VARCHAR(255) NOT NULL,
  `writer_name` VARCHAR(255) DEFAULT '',
  `title` TEXT NOT NULL,
  `slug` VARCHAR(500) NOT NULL,
  `deck` TEXT DEFAULT NULL,
  `content` LONGTEXT DEFAULT NULL,
  `category` VARCHAR(100) NOT NULL,
  `subcategories` TEXT DEFAULT NULL,
  `tags` TEXT DEFAULT NULL,
  `read_time` VARCHAR(50) DEFAULT '4 min read',
  `status` ENUM('draft','pending','published','rejected','trash') DEFAULT 'draft',
  `rejection_reason` TEXT DEFAULT NULL,
  `card_summary` TEXT DEFAULT NULL,
  `focus_keyword` VARCHAR(255) DEFAULT '',
  `meta_description` VARCHAR(500) DEFAULT '',
  `image` LONGTEXT DEFAULT NULL,
  `image_caption` TEXT DEFAULT NULL,
  `image_credit` VARCHAR(255) DEFAULT '',
  `views` INT(11) DEFAULT 0,
  `comments_count` INT(11) DEFAULT 0,
  `homepage_placement` VARCHAR(100) DEFAULT 'None',
  `is_sponsored` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_slug` (`slug`(255)),
  KEY `idx_status_category` (`status`, `category`),
  KEY `idx_placement` (`homepage_placement`),
  KEY `idx_writer_email` (`writer_email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. article_images (Uploaded media library)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `article_images` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `url` LONGTEXT DEFAULT NULL,
  `filename` VARCHAR(255) DEFAULT NULL,
  `uploader_email` VARCHAR(255) DEFAULT '',
  `caption` TEXT DEFAULT NULL,
  `credit` VARCHAR(255) DEFAULT '',
  `seo_keywords` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 4. saved_articles (Reader Bookmarks / Reading List)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `saved_articles` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `user_email` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL,
  `title` TEXT NOT NULL,
  `deck` TEXT DEFAULT NULL,
  `image` LONGTEXT DEFAULT NULL,
  `category` VARCHAR(100) DEFAULT 'General',
  `byline` VARCHAR(255) DEFAULT 'Forbes Staff',
  `read_time` VARCHAR(50) DEFAULT '4 min read',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_article` (`user_email`, `slug`),
  KEY `idx_user_email` (`user_email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 5. profile_details (Author / User Bio & Socials)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `profile_details` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `user_email` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(255) DEFAULT '',
  `role_title` VARCHAR(255) DEFAULT '',
  `bio` TEXT DEFAULT NULL,
  `avatar_url` MEDIUMTEXT DEFAULT NULL,
  `twitter_url` VARCHAR(500) DEFAULT '',
  `linkedin_url` VARCHAR(500) DEFAULT '',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_profile_email` (`user_email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 6. comments (Reader article comments & moderation)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comments` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `article_slug` VARCHAR(255) NOT NULL,
  `user_email` VARCHAR(255) NOT NULL,
  `user_name` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `status` ENUM('approved','pending','hidden') DEFAULT 'approved',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_article_slug` (`article_slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 7. ads (Dynamic Advertisement Slots)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ads` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) DEFAULT NULL,
  `slot_type` VARCHAR(50) DEFAULT NULL,
  `dimensions` VARCHAR(50) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `active` TINYINT(1) DEFAULT 1,
  `image` LONGTEXT DEFAULT NULL,
  `action_type` VARCHAR(50) DEFAULT NULL,
  `link` VARCHAR(500) DEFAULT NULL,
  `slot_key` VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slot_key` (`slot_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 8. advertise_leads (Advertiser Inquiries)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `advertise_leads` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `name` VARCHAR(255) DEFAULT NULL,
  `company` VARCHAR(255) DEFAULT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `whatsapp` VARCHAR(50) DEFAULT NULL,
  `service_option` VARCHAR(100) DEFAULT NULL,
  `requirements` TEXT DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'New',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 9. contact_submissions (Contact Us Inbox)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `contact_submissions` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) DEFAULT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `subject` VARCHAR(255) DEFAULT NULL,
  `message` TEXT DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'New',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 10. newsletter_subscribers
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(255) NOT NULL,
  `categories` TEXT DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_sub_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 11. newsletter_email_logs
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `newsletter_email_logs` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `article_id` INT(11) DEFAULT NULL,
  `category` VARCHAR(100) DEFAULT NULL,
  `recipient_email` VARCHAR(255) DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'sent',
  `sent_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 12. shorts_reels (Video / Shorts Manager)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `shorts_reels` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(500) NOT NULL,
  `video_url` TEXT NOT NULL,
  `thumbnail_url` TEXT DEFAULT NULL,
  `platform` VARCHAR(50) DEFAULT 'youtube',
  `display_order` INT(11) DEFAULT 0,
  `active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 13. team_members (Leadership / Editorial Team)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `team_members` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `role_title` VARCHAR(255) NOT NULL,
  `section` ENUM('executive','contributor') NOT NULL DEFAULT 'executive',
  `image_url` LONGTEXT DEFAULT NULL,
  `bio` TEXT DEFAULT NULL,
  `display_order` INT(11) DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
