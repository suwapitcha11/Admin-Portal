/*
  # Admin Portal Database Schema

  ## Overview
  This migration creates a comprehensive multi-tenant admin portal system for managing multiple client websites.
  
  ## 1. New Tables
  
  ### `admin_users`
  - `id` (uuid, primary key) - Admin user ID
  - `email` (text, unique) - Admin email
  - `full_name` (text) - Full name
  - `role` (text) - Role: 'super_admin', 'admin', 'editor'
  - `created_at` (timestamptz) - Creation timestamp
  
  ### `websites`
  - `id` (uuid, primary key) - Website ID
  - `name` (text) - Website name
  - `domain` (text) - Website domain
  - `api_key` (text, unique) - API key for external access
  - `status` (text) - Status: 'active', 'inactive', 'maintenance'
  - `logo_url` (text) - Logo URL
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `website_settings`
  - `id` (uuid, primary key) - Setting ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `footer_content` (jsonb) - Footer configuration
  - `navbar_content` (jsonb) - Navbar configuration
  - `contact_info` (jsonb) - Contact information
  - `social_media` (jsonb) - Social media links
  - `meta_settings` (jsonb) - SEO meta settings
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `services`
  - `id` (uuid, primary key) - Service ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `title` (text) - Service title
  - `description` (text) - Service description
  - `image_url` (text) - Service image
  - `icon` (text) - Icon name
  - `order_index` (integer) - Display order
  - `is_active` (boolean) - Active status
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `products`
  - `id` (uuid, primary key) - Product ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `name` (text) - Product name
  - `description` (text) - Product description
  - `price` (decimal) - Product price
  - `images` (jsonb) - Product images array
  - `category` (text) - Product category
  - `stock` (integer) - Stock quantity
  - `is_active` (boolean) - Active status
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `articles`
  - `id` (uuid, primary key) - Article ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `title` (text) - Article title
  - `content` (text) - Article content
  - `excerpt` (text) - Short excerpt
  - `featured_image` (text) - Featured image URL
  - `author` (text) - Author name
  - `category` (text) - Article category
  - `tags` (text[]) - Tags array
  - `is_published` (boolean) - Published status
  - `published_at` (timestamptz) - Publication date
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `galleries`
  - `id` (uuid, primary key) - Gallery ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `title` (text) - Gallery title
  - `images` (jsonb) - Images array with metadata
  - `category` (text) - Gallery category
  - `is_active` (boolean) - Active status
  - `created_at` (timestamptz) - Creation timestamp
  
  ### `testimonials`
  - `id` (uuid, primary key) - Testimonial ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `customer_name` (text) - Customer name
  - `customer_photo` (text) - Customer photo URL
  - `rating` (integer) - Rating (1-5)
  - `comment` (text) - Testimonial comment
  - `is_active` (boolean) - Active status
  - `created_at` (timestamptz) - Creation timestamp
  
  ### `team_members`
  - `id` (uuid, primary key) - Team member ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `name` (text) - Member name
  - `position` (text) - Position/role
  - `photo` (text) - Photo URL
  - `bio` (text) - Biography
  - `social_links` (jsonb) - Social media links
  - `order_index` (integer) - Display order
  - `is_active` (boolean) - Active status
  - `created_at` (timestamptz) - Creation timestamp
  
  ### `contact_messages`
  - `id` (uuid, primary key) - Message ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `name` (text) - Sender name
  - `email` (text) - Sender email
  - `phone` (text) - Sender phone
  - `subject` (text) - Message subject
  - `message` (text) - Message content
  - `status` (text) - Status: 'new', 'read', 'replied'
  - `created_at` (timestamptz) - Creation timestamp
  
  ### `faqs`
  - `id` (uuid, primary key) - FAQ ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `question` (text) - Question
  - `answer` (text) - Answer
  - `category` (text) - FAQ category
  - `order_index` (integer) - Display order
  - `is_active` (boolean) - Active status
  - `created_at` (timestamptz) - Creation timestamp
  
  ### `api_logs`
  - `id` (uuid, primary key) - Log ID
  - `website_id` (uuid, foreign key) - Reference to websites
  - `endpoint` (text) - API endpoint called
  - `method` (text) - HTTP method
  - `ip_address` (text) - Client IP address
  - `user_agent` (text) - Client user agent
  - `created_at` (timestamptz) - Request timestamp
  
  ## 2. Security
  - Enable RLS on all tables
  - Admin users can only access data after authentication
  - API access controlled by API keys with rate limiting
  - All sensitive operations logged for audit trail
  
  ## 3. Indexes
  - Created indexes on foreign keys for optimal query performance
  - Created indexes on frequently searched fields
*/

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('super_admin', 'admin', 'editor')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can view all admin users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only super admins can insert admin users"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- Create websites table
CREATE TABLE IF NOT EXISTS websites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  domain text NOT NULL,
  api_key text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'base64'),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  logo_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE websites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can view all websites"
  ON websites FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins and super admins can insert websites"
  ON websites FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Admins and super admins can update websites"
  ON websites FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- Create website_settings table
CREATE TABLE IF NOT EXISTS website_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  footer_content jsonb DEFAULT '{}',
  navbar_content jsonb DEFAULT '{}',
  contact_info jsonb DEFAULT '{}',
  social_media jsonb DEFAULT '{}',
  meta_settings jsonb DEFAULT '{}',
  updated_at timestamptz DEFAULT now(),
  UNIQUE(website_id)
);

ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can view all website settings"
  ON website_settings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated admins can insert website settings"
  ON website_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Authenticated admins can update website settings"
  ON website_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  image_url text DEFAULT '',
  icon text DEFAULT '',
  order_index integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_services_website_id ON services(website_id);
CREATE INDEX IF NOT EXISTS idx_services_is_active ON services(is_active);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can view all services"
  ON services FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated admins can insert services"
  ON services FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Authenticated admins can update services"
  ON services FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Authenticated admins can delete services"
  ON services FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  price decimal(10,2) DEFAULT 0,
  images jsonb DEFAULT '[]',
  category text DEFAULT '',
  stock integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_website_id ON products(website_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can view all products"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated admins can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Authenticated admins can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Authenticated admins can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create articles table
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text DEFAULT '',
  excerpt text DEFAULT '',
  featured_image text DEFAULT '',
  author text DEFAULT '',
  category text DEFAULT '',
  tags text[] DEFAULT '{}',
  is_published boolean DEFAULT false,
  published_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_articles_website_id ON articles(website_id);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_is_published ON articles(is_published);

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can view all articles"
  ON articles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated admins can insert articles"
  ON articles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Authenticated admins can update articles"
  ON articles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Authenticated admins can delete articles"
  ON articles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create galleries table
CREATE TABLE IF NOT EXISTS galleries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  title text NOT NULL,
  images jsonb DEFAULT '[]',
  category text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_galleries_website_id ON galleries(website_id);

ALTER TABLE galleries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can view all galleries"
  ON galleries FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated admins can manage galleries"
  ON galleries FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create testimonials table
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  customer_photo text DEFAULT '',
  rating integer DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_website_id ON testimonials(website_id);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can manage testimonials"
  ON testimonials FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create team_members table
CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  name text NOT NULL,
  position text DEFAULT '',
  photo text DEFAULT '',
  bio text DEFAULT '',
  social_links jsonb DEFAULT '{}',
  order_index integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_team_members_website_id ON team_members(website_id);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can manage team members"
  ON team_members FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create contact_messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  phone text DEFAULT '',
  subject text DEFAULT '',
  message text NOT NULL,
  status text DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_website_id ON contact_messages(website_id);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can manage contact messages"
  ON contact_messages FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create faqs table
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  question text NOT NULL,
  answer text NOT NULL,
  category text DEFAULT '',
  order_index integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_faqs_website_id ON faqs(website_id);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can manage FAQs"
  ON faqs FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users WHERE id = auth.uid()
    )
  );

-- Create api_logs table
CREATE TABLE IF NOT EXISTS api_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  method text NOT NULL,
  ip_address text DEFAULT '',
  user_agent text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_api_logs_website_id ON api_logs(website_id);
CREATE INDEX IF NOT EXISTS idx_api_logs_created_at ON api_logs(created_at DESC);

ALTER TABLE api_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated admins can view api logs"
  ON api_logs FOR SELECT
  TO authenticated
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_websites_updated_at') THEN
    CREATE TRIGGER update_websites_updated_at BEFORE UPDATE ON websites FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_website_settings_updated_at') THEN
    CREATE TRIGGER update_website_settings_updated_at BEFORE UPDATE ON website_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_services_updated_at') THEN
    CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_products_updated_at') THEN
    CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_articles_updated_at') THEN
    CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON articles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;