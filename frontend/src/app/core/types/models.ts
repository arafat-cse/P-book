export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  approved_books_count?: number | null;
  notes_count?: number | null;
  bookmarks_count?: number | null;
}

export interface Book {
  id: number;
  title: string;
  slug: string;
  author: string | null;
  price: number;
  short_description: string;
  description?: string;
  cover_url: string | null;
  is_featured: boolean;
  preview_page_count: number;
  preview_url: string | null;
  reader_url?: string | null;
  access_status?: 'pending' | 'approved' | 'rejected' | null;
  total_pages?: number | null;
  is_published?: boolean;
}

export interface Payment {
  id: number;
  transaction_id: string;
  provider: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string | null;
  admin_feedback?: string | null;
  reviewed_at?: string | null;
  created_at?: string | null;
  book?: Book | null;
  user?: User | null;
}

export interface Note {
  id: number;
  page_number: number;
  note: string;
  updated_at: string | null;
  book?: Book | null;
}

export interface Bookmark {
  id: number;
  page_number: number;
  label: string | null;
  updated_at: string | null;
  book?: Book | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}
