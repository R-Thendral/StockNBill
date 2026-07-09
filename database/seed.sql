USE stocknbill;

INSERT INTO roles(name, description) VALUES
('Admin', 'Administrator with full access'),
('Cashier', 'Cashier with billing and sales access');

INSERT INTO users(username, password, full_name, role_id) VALUES
('admin', '$2a$10$EpPceEMdLsPL64/VQjhfWeG5EjFzJqfihns8EH4OZ0fI9hjV3C1iK', 'System Administrator', 1),
('cashier', '$2a$10$NLtfQ3qSkU4oGHmWQO9w3OxllsDbS7hKAboFbnV2PLMQ0vvbTKQ7G', 'Store Cashier', 2);

INSERT INTO categories(name, description) VALUES
('Dairy', 'Milk, cheese, butter and other dairy products'),
('Bakery', 'Bread, cakes, pastries'),
('Grocery', 'Staples and packaged food');

INSERT INTO suppliers(supplier_name, contact_person, phone, email, address) VALUES
('Fresh Farms', 'Ravi Kumar', '9876543210', 'ravi@freshfarms.com', '12 Market Road, City'),
('BakeHouse Supplies', 'Meera Singh', '9123456780', 'meera@bakehouse.com', '45 Baker Street');

INSERT INTO products(barcode, name, category_id, brand, supplier_id, purchase_price, selling_price, quantity, manufacturing_date, expiry_date, gst_percentage, description, status)
VALUES
('1001001001001', 'Whole Milk 1L', 1, 'Fresh Farms', 1, 50.00, 60.00, 20, '2026-06-10', '2026-07-14', 5.00, 'Full fat fresh milk', 'Active'),
('1001001001002', 'White Bread', 2, 'BakeHouse', 2, 25.00, 35.00, 15, '2026-07-01', '2026-07-10', 5.00, 'Sliced fresh bread', 'Active'),
('1001001001003', 'Basmati Rice 5kg', 3, 'GrainCo', NULL, 380.00, 420.00, 10, '2026-01-10', '2027-10-12', 12.00, 'Premium basmati rice', 'Active');
