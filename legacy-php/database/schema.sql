-- Schoolaboration database schema (MySQL / MariaDB)
-- Reconstructed from the queries used in includes/*.php.
-- Import with:  mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS schoolaboration CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE schoolaboration;

-- registered users (passwords are stored as password_hash() values)
CREATE TABLE IF NOT EXISTS user_info (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(100) NOT NULL UNIQUE,
    email            VARCHAR(150) NOT NULL UNIQUE,
    phone            VARCHAR(20)  NOT NULL UNIQUE,
    password         VARCHAR(255) NOT NULL,
    profile_picture  VARCHAR(255) DEFAULT 'images/profile/usericon.svg'
);

-- note-storage folders owned by a user
CREATE TABLE IF NOT EXISTS folder (
    folder_id    INT AUTO_INCREMENT PRIMARY KEY,
    folder_name  VARCHAR(255) NOT NULL,
    user_phone   VARCHAR(20)  NOT NULL,
    folder_path  VARCHAR(255) NOT NULL,
    datetime     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- files uploaded into folders
CREATE TABLE IF NOT EXISTS files (
    file_id      INT AUTO_INCREMENT PRIMARY KEY,
    file_name    VARCHAR(255) NOT NULL,
    file_path    VARCHAR(255) NOT NULL,
    folder_id    INT,
    user_phone   VARCHAR(20),
    upload_date  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (folder_id) REFERENCES folder(folder_id) ON DELETE CASCADE
);

-- files shared with another user
CREATE TABLE IF NOT EXISTS sharedwithme (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    file_path   VARCHAR(255) NOT NULL,
    user_phone  VARCHAR(20)  NOT NULL,
    file_name   VARCHAR(255) NOT NULL,
    shared_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- friend requests (confirm = 1 once accepted)
CREATE TABLE IF NOT EXISTS friends (
    serial     INT AUTO_INCREMENT PRIMARY KEY,
    fri_name   VARCHAR(100),
    email      VARCHAR(150),
    phone      VARCHAR(20),
    from_mail  VARCHAR(150),
    to_mail    VARCHAR(150),
    confirm    TINYINT(1) DEFAULT 0
);

-- courses created by the admin
CREATE TABLE IF NOT EXISTS course_out (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    course_id    VARCHAR(20)  NOT NULL,
    course_name  VARCHAR(150) NOT NULL,
    course_pic   VARCHAR(255)
);

-- course materials (slides, notes) uploaded by the admin
CREATE TABLE IF NOT EXISTS course_material (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    course_id        VARCHAR(20)  NOT NULL,
    coursefile_path  VARCHAR(255) NOT NULL
);

-- motivational quotes shown on the dashboard
CREATE TABLE IF NOT EXISTS quotes (
    q_id    INT AUTO_INCREMENT PRIMARY KEY,
    quotes  TEXT NOT NULL
);

INSERT INTO quotes (quotes) VALUES
 ('The secret of getting ahead is getting started.'),
 ('Small steps every day add up to big results.'),
 ('Learning never exhausts the mind.');
