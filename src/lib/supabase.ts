import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: 'super_admin' | 'admin' | 'editor';
          created_at: string;
        };
      };
      websites: {
        Row: {
          id: string;
          name: string;
          domain: string;
          api_key: string;
          status: 'active' | 'inactive' | 'maintenance';
          logo_url: string;
          created_at: string;
          updated_at: string;
        };
      };
      services: {
        Row: {
          id: string;
          website_id: string;
          title: string;
          description: string;
          image_url: string;
          icon: string;
          order_index: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      products: {
        Row: {
          id: string;
          website_id: string;
          name: string;
          description: string;
          price: number;
          images: any[];
          category: string;
          stock: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      articles: {
        Row: {
          id: string;
          website_id: string;
          title: string;
          content: string;
          excerpt: string;
          featured_image: string;
          author: string;
          category: string;
          tags: string[];
          is_published: boolean;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
};
