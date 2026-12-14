export interface Address {
  id: number;
  id_user: number;
  name: string;
  district: string;
  city: string;
}

export interface Course {
  id: number;
  name: string;
  professor: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  picture: string | null;
  addresses?: Address[];
  courses?: Course[];
}

export interface Message {
  id: number;
  course_id: number;
  user_id: number;
  text: string;
  createdAt?: string;
  user?: Pick<User, 'id' | 'name'>;
}

export interface Paginated<T> {
  page: number;
  limit: number;
  total: number;
  next: number | null;
  data: T[];
}

export type PaginatedWithCache<T> = Paginated<T> & { cacheStatus: string };

// ── Derived types ─────────────────────────────────────────────────────────────

export type UserCreate = Omit<User, 'id' | 'picture' | 'addresses' | 'courses'> & {
  password: string;
};

export type UserUpdate = Partial<Pick<User, 'name' | 'email'>>;

export type AddressCreate = Omit<Address, 'id' | 'id_user'>;

export type AddressUpdate = Partial<AddressCreate>;

export type CourseCreate = Omit<Course, 'id'>;

export type CourseUpdate = Partial<CourseCreate>;
