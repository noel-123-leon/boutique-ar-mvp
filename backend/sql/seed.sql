INSERT INTO dresses (name, sku, asset_path, price) VALUES
('Realistic Dress Shirt', 'SKU-RDS-001', '/assets/models/realistic_dress_shirt.glb', 125.00),
('Steampunk Captain Uniform', 'SKU-SCU-002', '/assets/models/steampunk_airship_captain_dress_uniform.glb', 1450.00),
('Elegant Dress', 'SKU-ED-003', '/assets/models/dress.glb', 890.00)
ON CONFLICT (sku) DO NOTHING;
