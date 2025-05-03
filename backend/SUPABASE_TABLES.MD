1. Settings Table
   CREATE TABLE settings (
   id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
   category TEXT NOT NULL,
   settings_data JSONB NOT NULL,
   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

-- Create index on category for faster lookups
CREATE INDEX settings_category_idx ON settings(category); 2. Messages Table
CREATE TABLE messages (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
user_id TEXT NOT NULL,
role TEXT NOT NULL,
content TEXT NOT NULL,
timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX messages_user_id_idx ON messages(user_id);
CREATE INDEX messages_timestamp_idx ON messages(timestamp); 3. Admins Table
CREATE TABLE admins (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
email TEXT UNIQUE NOT NULL,
name TEXT NOT NULL,
password_hash TEXT NOT NULL,
role TEXT NOT NULL DEFAULT 'admin',
last_login TIMESTAMP WITH TIME ZONE,
created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX admins_email_idx ON admins(email); 4. Blocked Users Table
CREATE TABLE blocked_users (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
user_id TEXT NOT NULL,
blocked_by TEXT NOT NULL,
blocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
is_blocked BOOLEAN NOT NULL DEFAULT TRUE
);

-- Create index on user_id for faster lookups
CREATE INDEX blocked_users_user_id_idx ON blocked_users(user_id);
CREATE INDEX blocked_users_is_blocked_idx ON blocked_users(is_blocked); 5. Active Users Table (Optional)
CREATE TABLE active_users (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
user_id TEXT UNIQUE NOT NULL,
last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on user_id for faster lookups
CREATE INDEX active_users_user_id_idx ON active_users(user_id);
