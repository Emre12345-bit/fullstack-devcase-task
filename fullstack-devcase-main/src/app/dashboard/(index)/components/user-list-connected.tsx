'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  CalendarIcon,
  EllipsisVerticalIcon,
  FunnelIcon,
  PlusCircleIcon,
  RefreshCwIcon,
  Search,
  SearchIcon,
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import CommentsDataTable from './data-table';
import { userService, User } from '@/lib/api/user.service';
import { SortingState } from '@tanstack/react-table';
import UserFormModal from './user-form-modal';
import { useAuth } from '@/contexts/auth-context';

interface TableUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt: string;
  children?: TableUser[];
  // Keep original user data for editing
  originalUser?: User;
}

export default function UserListConnected() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { logout, user: currentUser } = useAuth();

  const [data, setData] = useState<TableUser[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalItems: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Check if current user is admin
  const isAdmin = currentUser?.role === 'admin';

  // Convert API user to table user format
  const convertToTableUser = (user: User): TableUser => ({
    id: user.id,
    fullName: `${user.firstName} ${user.lastName}`,
    email: user.email,
    avatarUrl: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`,
    role: user.role, // Direct mapping: 'admin' or 'user'
    isActive: user.status === 'active',
    createdAt: user.createdAt,
    children: user.children?.map(convertToTableUser),
    originalUser: user, // Keep original for editing
  });

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const page = parseInt(searchParams.get('page') || '1');
      const sortBy = searchParams.get('sortBy') || 'id';
      const sortOrder = (searchParams.get('sortOrder') || 'asc') as 'asc' | 'desc';
      const search = searchParams.get('search') || '';

      const response = await userService.getUsers({
        page,
        limit: 10,
        sortBy,
        sortOrder,
        search,
      });

      const tableData = response.data.map(convertToTableUser);
      setData(tableData);
      setPagination({
        page: response.pagination.page,
        totalPages: response.pagination.totalPages,
        totalItems: response.pagination.total,
      });
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setError(err.response?.data?.message || 'Failed to load users');
      
      // If unauthorized, logout
      if (err.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }, [searchParams, logout]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handlePaginationChange = (pageIndex: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', (pageIndex + 1).toString());
    router.push(`/dashboard?${params.toString()}`);
  };

  const handleSortingChange = (newSorting: SortingState) => {
    setSorting(newSorting);
    const params = new URLSearchParams(searchParams.toString());
    
    if (newSorting.length > 0) {
      const sort = newSorting[0];
      params.set('sortBy', sort.id);
      params.set('sortOrder', sort.desc ? 'desc' : 'asc');
    } else {
      params.delete('sortBy');
      params.delete('sortOrder');
    }
    
    router.push(`/dashboard?${params.toString()}`);
  };

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchQuery) {
      params.set('search', searchQuery);
    } else {
      params.delete('search');
    }
    params.set('page', '1'); // Reset to first page
    router.push(`/dashboard?${params.toString()}`);
  };

  const handleRefresh = () => {
    fetchUsers();
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const handleModalSuccess = () => {
    handleModalClose();
    fetchUsers(); // Refresh the list
  };

  const handleEdit = async (tableUser: TableUser) => {
    try {
      // Fetch full user details including children from backend
      const response = await userService.getUserById(tableUser.id);
      setEditingUser(response.data);
      setIsModalOpen(true);
    } catch (err) {
      console.error('Error fetching user details:', err);
      // Fallback to original user data if available
      if (tableUser.originalUser) {
        setEditingUser(tableUser.originalUser);
        setIsModalOpen(true);
      }
    }
  };

  const handleDelete = async (tableUser: TableUser) => {
    if (!confirm(`Are you sure you want to delete ${tableUser.fullName}?`)) {
      return;
    }

    try {
      await userService.deleteUser(tableUser.id);
      fetchUsers(); // Refresh the list
    } catch (err: any) {
      console.error('Error deleting user:', err);
      setError(err.response?.data?.message || 'Failed to delete user');
    }
  };

  if (loading && data.length === 0) {
    return (
      <Card className="gap-10 p-[30px]">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="gap-10 p-[30px]">
        <div className="flex justify-between items-center gap-2">
          <p className="flex-1 font-bold text-xl">All Users</p>
          <div className="relative hidden md:block">
            <Input
              placeholder="Search here"
              className="pl-10 py-2!"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button
              size="icon"
              variant="ghost"
              className="absolute left-px top-px p-[12px] [&_svg]:size-5!"
              onClick={handleSearch}
            >
              <Search />
            </Button>
          </div>
          <Button size="icon" variant="ghost" className="border md:hidden">
            <SearchIcon />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="border hidden md:flex"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCwIcon className={loading ? 'animate-spin' : ''} />
          </Button>
          <Button size="icon" variant="ghost" className="border hidden md:flex">
            <CalendarIcon />
          </Button>
          <Button size="icon" variant="ghost" className="border hidden md:flex">
            <FunnelIcon />
          </Button>
          <Button size="icon" variant="ghost" className="border">
            <EllipsisVerticalIcon />
          </Button>
          {isAdmin && (
            <Button onClick={handleAddUser}>
              <PlusCircleIcon /> Add New User
            </Button>
          )}
        </div>

        {error && (
          <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
            {error}
          </div>
        )}

        {!error && data.length === 0 && !loading && (
          <div className="py-20 text-center text-gray-500">
            <p className="text-lg font-medium">No users found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}

        {!error && data.length > 0 && (
          <CommentsDataTable
            data={data}
            pagination={pagination}
            onPaginationChange={handlePaginationChange}
            onSortingChange={handleSortingChange}
            sorting={sorting}
            onEdit={handleEdit}
            onDelete={handleDelete}
            isAdmin={isAdmin}
          />
        )}
      </Card>

      <UserFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        user={editingUser}
      />
    </>
  );
}

