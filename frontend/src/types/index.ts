export type UserRole = 'student' | 'trainer' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  bio: string;
  created_at?: string;
}

export interface Course {
  id: number;
  trainer_id: number;
  trainer_name: string;
  trainer_bio?: string;
  title: string;
  category: string;
  level: string;
  price: number;
  currency: string;
  summary: string;
  description: string;
  cover_emoji: string;
  duration: string;
  has_pdf?: boolean;
  pdf_filename?: string | null;
  lesson_count?: number;
  student_count?: number;
  sales_count?: number;
  revenue?: number;
}

export interface Lesson {
  id: number;
  position: number;
  title: string;
  is_free_preview: boolean;
  locked: boolean;
  content: string | null;
  video_url: string | null;
}

export interface CourseDetailResponse {
  course: Course;
  lessons: Lesson[];
  hasAccess: boolean;
  isOwner: boolean;
  enrollment: {
    id: number;
    payment_ref: string;
    payment_method: string;
    purchased_at: string;
  } | null;
}

export interface Design {
  id: number;
  trainer_id: number;
  trainer_name: string;
  title: string;
  machine_type: string;
  file_format: string;
  material: string;
  dimensions: string;
  price: number;
  currency: string;
  summary: string;
  svg_preview: string;
  download_filename: string;
  sales_count?: number;
  revenue?: number;
  unlocked?: boolean;
}

export interface ForumTopic {
  id: number;
  title: string;
  category: string;
  body: string;
  views: number;
  pinned: boolean;
  author_name: string;
  author_role: string;
  reply_count?: number;
  created_at?: string;
}

export interface ForumReply {
  id: number;
  body: string;
  author_name: string;
  author_role: string;
  created_at?: string;
}

export interface MachineBooking {
  id?: number;
  machine_name: string;
  booking_date: string;
  time_slot: string;
  project_note?: string;
  user_name?: string;
  created_at?: string;
}

export interface TrainerServiceItem {
  id: number;
  title: string;
  category: string;
  price: number;
  delay_text: string;
  description: string;
  active: boolean;
  trainer_name?: string;
}

export interface CartItem {
  kind: 'course' | 'design';
  id: number;
  title: string;
  price: number;
  meta: string;
}

export type AppView =
  | 'home'
  | 'catalog'
  | 'about'
  | 'designs'
  | 'machines'
  | 'forum'
  | 'contact'
  | 'auth'
  | 'my-courses'
  | 'trainer'
  | 'admin';
