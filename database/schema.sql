CREATE DATABASE community_db;
USE community_db;
-- 1. Help Requests Table
CREATE TABLE help_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    category ENUM('Education', 'Tech', 'Emergency', 'General Help') NOT NULL,
    status ENUM('Open', 'In Progress', 'Closed') DEFAULT 'Open',
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

