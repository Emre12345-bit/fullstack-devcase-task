'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { userService, User, CreateUserData, UpdateUserData } from '@/lib/api/user.service';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { XIcon } from 'lucide-react';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user?: User | null;
}

export default function UserFormModal({
  isOpen,
  onClose,
  onSuccess,
  user,
}: UserFormModalProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'user' as 'admin' | 'user',
    status: 'active' as 'active' | 'inactive' | 'pending',
    avatar: '',
    parentId: null as string | null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [availableParents, setAvailableParents] = useState<User[]>([]);
  const [loadingParents, setLoadingParents] = useState(false);
  const [selectedChildToAdd, setSelectedChildToAdd] = useState<string>('');
  // Local state for child management (will be applied on form submit)
  const [childrenToAdd, setChildrenToAdd] = useState<string[]>([]);
  const [childrenToRemove, setChildrenToRemove] = useState<string[]>([]);

  // Fetch all users for parent selection and reset child management state
  useEffect(() => {
    if (isOpen) {
      fetchAvailableParents();
      setSelectedChildToAdd('');
      setChildrenToAdd([]);
      setChildrenToRemove([]);
    }
  }, [isOpen]);

  const handleRemoveChild = (childId: string) => {
    if (childrenToAdd.includes(childId)) {
      setChildrenToAdd(childrenToAdd.filter(id => id !== childId));
    } else {
      if (!childrenToRemove.includes(childId)) {
        setChildrenToRemove([...childrenToRemove, childId]);
      }
    }
  };

  const handleAddChild = () => {
    if (!selectedChildToAdd) {
      return;
    }

    if (!childrenToAdd.includes(selectedChildToAdd)) {
      setChildrenToAdd([...childrenToAdd, selectedChildToAdd]);
    }
    
    if (childrenToRemove.includes(selectedChildToAdd)) {
      setChildrenToRemove(childrenToRemove.filter(id => id !== selectedChildToAdd));
    }
    
    setSelectedChildToAdd('');
  };

  const getAvailableChildUsers = () => {
    const currentChildIds = user?.children?.map(c => c.id) || [];
    const allChildIds = [...currentChildIds, ...childrenToAdd];
    return availableParents.filter(u => !allChildIds.includes(u.id));
  };

  const getCurrentChildren = () => {
    const currentChildren = user?.children || [];
    
    const filteredChildren = currentChildren.filter(child => !childrenToRemove.includes(child.id));
    
    const childrenToAddData = childrenToAdd
      .map(id => availableParents.find(u => u.id === id))
      .filter((u): u is User => u !== undefined);
    
    return [...filteredChildren, ...childrenToAddData];
  };

  const fetchAvailableParents = async () => {
    try {
      setLoadingParents(true);
      const response = await userService.getUsers({ limit: 100 });
      const filteredUsers = response.data.filter(u => {
        if (user && u.id === user.id) return false;
        if (user && u.parentId === user.id) return false;
        return true;
      });
      setAvailableParents(filteredUsers);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoadingParents(false);
    }
  };

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email,
        password: '', // Don't populate password for editing
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
        avatar: user.avatar || '',
        parentId: user.parentId || null,
      });
    } else {
      setFormData({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        role: 'user',
        status: 'active',
        avatar: '',
        parentId: null,
      });
    }
  }, [user, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (user) {
        // Update existing user
        const updateData: UpdateUserData = {
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          role: formData.role,
          status: formData.status,
          parentId: formData.parentId,
        };
        
        // Only include avatar if provided
        if (formData.avatar) {
          updateData.avatar = formData.avatar;
        }
        
        // Only include password if it's provided and not empty
        if (formData.password && formData.password.trim()) {
          updateData.password = formData.password;
        }

        await userService.updateUser(user.id, updateData);

        for (const childId of childrenToRemove) {
          await userService.updateUser(childId, { parentId: null });
        }

        for (const childId of childrenToAdd) {
          await userService.updateUser(childId, { parentId: user.id });
        }
      } else {
        const createData: CreateUserData = {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          role: formData.role,
          status: formData.status,
          parentId: formData.parentId,
        };

        if (formData.avatar && formData.avatar.trim()) {
          createData.avatar = formData.avatar;
        }

        const newUser = await userService.createUser(createData);

        for (const childId of childrenToAdd) {
          await userService.updateUser(childId, { parentId: newUser.data.id });
        }
      }

      onSuccess();
    } catch (err: any) {
      console.error('Error saving user:', err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.message ||
          'Failed to save user'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">
          {user ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı Ekle'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              E-posta *
            </label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Şifre {user ? '(boş bırakın değişmez)' : '*'}
            </label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!user}
              disabled={loading}
              placeholder={user ? 'Boş bırakın değişmez' : ''}
            />
            {!user && (
              <p className="text-xs text-gray-500">
                Min 8 karakter, 1 büyük harf, 1 küçük harf, 1 rakam
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="firstName" className="text-sm font-medium">
                Ad *
              </label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) =>
                  setFormData({ ...formData, firstName: e.target.value })
                }
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="lastName" className="text-sm font-medium">
                Soyad *
              </label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) =>
                  setFormData({ ...formData, lastName: e.target.value })
                }
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="role" className="text-sm font-medium">
              Rol *
            </label>
            <Select
              key={`role-${user?.id || 'new'}-${formData.role}`}
              value={formData.role}
              onValueChange={(value: 'admin' | 'user') =>
                setFormData({ ...formData, role: value })
              }
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Rol seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Kullanıcı</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="status" className="text-sm font-medium">
              Durum *
            </label>
            <Select
              key={`status-${user?.id || 'new'}-${formData.status}`}
              value={formData.status}
              onValueChange={(value: 'active' | 'inactive' | 'pending') =>
                setFormData({ ...formData, status: value })
              }
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Durum seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Pasif</SelectItem>
                <SelectItem value="pending">Beklemede</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="avatar" className="text-sm font-medium">
              Avatar URL (opsiyonel)
            </label>
            <Input
              id="avatar"
              type="url"
              value={formData.avatar}
              onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
              disabled={loading}
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="parentId" className="text-sm font-medium">
              Üst Kullanıcı (opsiyonel)
            </label>
            <Select
              key={`parent-${user?.id || 'new'}-${formData.parentId}`}
              value={formData.parentId || 'none'}
              onValueChange={(value: string) =>
                setFormData({ ...formData, parentId: value === 'none' ? null : value })
              }
              disabled={loading || loadingParents}
            >
              <SelectTrigger>
                <SelectValue placeholder={loadingParents ? 'Yükleniyor...' : 'Üst kullanıcı seçin'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Yok</SelectItem>
                {availableParents.map((parent) => (
                  <SelectItem key={parent.id} value={parent.id}>
                    {parent.firstName} {parent.lastName} ({parent.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
            <label className="text-sm font-medium">Alt Kullanıcılar</label>
            <p className="text-xs text-muted-foreground">
              Değişiklikler &quot;{user ? 'Güncelle' : 'Oluştur'}&quot; butonuna basınca kaydedilecek
            </p>
            
            <div className="flex gap-2">
              <div className="flex-1">
                <Select
                  value={selectedChildToAdd}
                  onValueChange={setSelectedChildToAdd}
                  disabled={loading || loadingParents}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={loadingParents ? 'Yükleniyor...' : 'Alt kullanıcı ekle'} />
                  </SelectTrigger>
                  <SelectContent>
                    {getAvailableChildUsers().length === 0 ? (
                      <SelectItem value="none" disabled>Uygun kullanıcı yok</SelectItem>
                    ) : (
                      getAvailableChildUsers().map((availableUser) => (
                        <SelectItem key={availableUser.id} value={availableUser.id}>
                          {availableUser.firstName} {availableUser.lastName} ({availableUser.email})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                onClick={handleAddChild}
                disabled={!selectedChildToAdd || loading}
                size="sm"
              >
                Ekle
              </Button>
            </div>

            {getCurrentChildren().length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Mevcut Alt Kullanıcılar:</p>
                <div className="flex flex-wrap gap-2">
                  {getCurrentChildren().map((child) => {
                    const isNewlyAdded = childrenToAdd.includes(child.id);
                    const isPendingRemoval = childrenToRemove.includes(child.id);
                    
                    return (
                      <Badge 
                        key={child.id} 
                        variant={isNewlyAdded ? "default" : isPendingRemoval ? "outline" : "secondary"}
                        className={`text-xs flex items-center gap-1 pr-1 ${isPendingRemoval ? 'opacity-50 line-through' : ''} ${isNewlyAdded ? 'bg-green-100 text-green-800' : ''}`}
                      >
                        {child.firstName} {child.lastName}
                        {isNewlyAdded && <span className="text-xs">(yeni)</span>}
                        <button
                          type="button"
                          onClick={() => handleRemoveChild(child.id)}
                          disabled={loading}
                          className="ml-1 hover:bg-gray-300 rounded-full p-0.5 transition-colors disabled:opacity-50"
                        >
                          <XIcon className="h-3 w-3" />
                        </button>
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}

            {getCurrentChildren().length === 0 && (
              <p className="text-xs text-muted-foreground italic">Henüz alt kullanıcı yok.</p>
            )}
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="flex-1"
            >
              İptal
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Kaydediliyor...' : user ? 'Güncelle' : 'Oluştur'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

