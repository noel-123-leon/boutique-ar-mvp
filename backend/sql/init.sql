CREATE TABLE IF NOT EXISTS dresses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    asset_path VARCHAR(500) NOT NULL,
    texture_url VARCHAR(500),
    price NUMERIC(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS customer_sessions (
    id SERIAL PRIMARY KEY,
    room_id VARCHAR(100) NOT NULL,
    current_dress_id INTEGER REFERENCES dresses(id),
    calculated_shoulder_width NUMERIC(10, 2),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
