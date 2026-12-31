-- Creates the database and tables for users and their saved deals

-- Makes the database and switches to it
CREATE DATABASE property_analyzer;

USE property_analyzer;

-- Each user logs in with their own email
CREATE TABLE users (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    -- Stores a scrambled password and never the real one
    password_hash VARCHAR(255) NOT NULL
);

-- Each saved deal belongs to one user
CREATE TABLE deals (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    address VARCHAR(255) NOT NULL,
    bedrooms INT,
    list_price DECIMAL(12,2) NOT NULL,
    monthly_profit DECIMAL(12,2) NOT NULL,
    cash_return DECIMAL(8,2) NOT NULL,
    target_return DECIMAL(8,2) NOT NULL,
    max_offer DECIMAL(12,2) NOT NULL,
    -- A user can only save the same address once
    UNIQUE (user_id, address),
    -- Links the deal to a real user
    FOREIGN KEY (user_id) REFERENCES users(id)
);