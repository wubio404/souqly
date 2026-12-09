-- The only manual insert: the first admin. Login admin@souqly.local / Admin@123, then change the password in the app.
INSERT INTO users (email, password_hash, fname, lname, user_type)
VALUES ('admin@souqly.local', '$2b$10$qf6iEIDzxuC/s5sgfNgPZuCXLt6rBW/YykUp4vp821FudJetJFf5y',
        'Platform', 'Admin', 'admin');
INSERT INTO admins (user_id) SELECT user_id FROM users WHERE email = 'admin@souqly.local';
