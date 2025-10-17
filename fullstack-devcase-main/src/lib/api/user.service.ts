import apiClient from './client';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  role: 'admin' | 'user';
  status: 'active' | 'inactive' | 'pending';
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  children?: User[];
}

export interface UsersResponse {
  success: boolean;
  message: string;
  data: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserDetailResponse {
  success: boolean;
  message: string;
  data: User;
}

export interface GetUsersParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  role?: 'admin' | 'user';
  status?: 'active' | 'inactive' | 'pending';
  parentId?: string | null;
}

export interface CreateUserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'admin' | 'user';
  status?: 'active' | 'inactive' | 'pending';
  avatar?: string;
  parentId?: string | null;
}

export interface UpdateUserData {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: 'admin' | 'user';
  status?: 'active' | 'inactive' | 'pending';
  avatar?: string;
  parentId?: string | null;
}

export const userService = {
  async getUsers(params: GetUsersParams = {}): Promise<UsersResponse> {
    const response = await apiClient.get<UsersResponse>('/users', { params });
    return response.data;
  },

  async getUserById(id: string): Promise<UserDetailResponse> {
    const response = await apiClient.get<UserDetailResponse>(`/users/${id}`);
    return response.data;
  },

  async createUser(data: CreateUserData): Promise<UserDetailResponse> {
    const response = await apiClient.post<UserDetailResponse>('/users', data);
    return response.data;
  },

  async updateUser(id: string, data: UpdateUserData): Promise<UserDetailResponse> {
    const response = await apiClient.put<UserDetailResponse>(`/users/${id}`, data);
    return response.data;
  },

  async deleteUser(id: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },
};

