export interface Region {
  id: number;
  name: string;
}

export interface District {
  id: number;
  name: string;
}

export interface Section {
  id: number;
  name: string;
}

export interface Job {
  id: number;
  name: string;
}

export interface Service {
  id: number;
  name: string;
}

export interface PortfolioMedia {
  id: number;
  file_url: string;
}

export interface WorkerService {
  id: number;
  section_name: string;
  job_name: string;
  service_name: string;
  price: number;
}

export interface WorkerServiceCard {
  service_name: string;
  price: number;
}

export interface Review {
  id: number;
  username: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Worker {
  id: number;
  full_name: string;
  region: Region | null;
  district: District | null;
  profile_image: string | null;
  bio?: string;
  experience_years?: string;
  avg_rating: string | null;
  review_count: number;
  is_available: boolean;
  created_at?: string;
  last_online?: string;
  services?: WorkerService[];
  portfolio?: PortfolioMedia[];
  reviews?: Review[];
  phone: string | null;
}

export interface WorkerCard {
  id: number;
  full_name: string;
  region: Region | null;
  district: District | null;
  profile_image: string | null;
  avg_rating: string | null;
  review_count: number;
  services: WorkerServiceCard[];
  phone: string | null;
}

export interface SavedWorker {
  id: number;
  worker_detail: WorkerCard;
  created_at: string;
}

export interface JobPost {
  id: number;
  title: string;
  description: string;
  section: number;
  section_name: string;
  job: number;
  job_name: string;
  region: number;
  region_name: string;
  district: number;
  district_name: string;
  user_phone?: string;
  user_full_name?: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id?: number;
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  region?: Region | null;
  district?: District | null;
  profile_image?: string | null;
  role?: 'worker' | 'customer' | 'admin';
  created_at?: string;
  is_onboarded?: boolean;
}
