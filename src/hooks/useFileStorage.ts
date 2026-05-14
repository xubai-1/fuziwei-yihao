import { useState, useEffect, useCallback } from 'react';
import type { FileItem, Folder } from '@/types';

// API 基础地址：空字符串表示使用相对路径（跟随当前域名）
// 开发时 vite 代理会自动转发 /api 到后端，生产时 Nginx 会处理
const API_BASE = '';

export function useFileStorage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 获取所有文件夹
  const fetchFolders = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/folders`);
      if (!res.ok) throw new Error('获取文件夹失败');
      const data = await res.json();
      // 转换数据库字段名到前端命名规范
      const mapped: Folder[] = data.map((f: any) => ({
        id: f.id,
        name: f.name,
        parentId: f.parent_id,
        icon: f.icon,
        createdAt: f.created_at,
      }));
      setFolders(mapped);
    } catch (err) {
      console.error('获取文件夹失败:', err);
    }
  }, []);

  // 获取所有文件
  const fetchFiles = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/files`);
      if (!res.ok) throw new Error('获取文件失败');
      const data = await res.json();
      // 转换数据库字段名到前端命名规范，并生成访问 URL
      const mapped: FileItem[] = data.map((f: any) => ({
        id: f.id,
        name: f.name,
        type: f.type,
        size: f.size,
        url: `${API_BASE}/api/files/${f.id}/download`,
        thumbnail: f.type === 'image' ? `${API_BASE}/api/files/${f.id}/download` : undefined,
        uploadTime: f.created_at,
        folderId: f.folder_id,
      }));
      setFiles(mapped);
    } catch (err) {
      console.error('获取文件失败:', err);
    }
  }, []);

  // 初始化加载数据
  useEffect(() => {
    Promise.all([fetchFolders(), fetchFiles()]).then(() => {
      setIsLoaded(true);
    });
  }, [fetchFolders, fetchFiles]);

  const formatFileSize = useCallback((bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }, []);

  // 添加文件（上传）
  const addFile = useCallback(async (file: File, folderId: string | null = null): Promise<FileItem> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderId', folderId || '');

    const res = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '上传失败');
    }

    const data = await res.json();
    const newFile: FileItem = {
      id: data.id,
      name: data.name,
      type: data.type,
      size: data.size,
      url: `${API_BASE}/api/files/${data.id}/download`,
      thumbnail: data.type === 'image' ? `${API_BASE}/api/files/${data.id}/download` : undefined,
      uploadTime: data.created_at,
      folderId: data.folder_id,
    };

    setFiles(prev => [newFile, ...prev]);
    return newFile;
  }, []);

  // 删除文件
  const deleteFile = useCallback(async (id: string) => {
    const res = await fetch(`${API_BASE}/api/files/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('删除失败');
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  // 添加文件夹
  const addFolder = useCallback(async (name: string, parentId: string | null = null) => {
    const res = await fetch(`${API_BASE}/api/folders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, parentId }),
    });

    if (!res.ok) throw new Error('创建文件夹失败');

    const data = await res.json();
    const newFolder: Folder = {
      id: data.id,
      name: data.name,
      parentId: data.parent_id,
      icon: data.icon,
      createdAt: data.created_at,
    };

    setFolders(prev => [...prev, newFolder]);
    return newFolder;
  }, []);

  // 删除文件夹
  const deleteFolder = useCallback(async (id: string) => {
    const res = await fetch(`${API_BASE}/api/folders/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('删除文件夹失败');

    // 删除后重新拉取数据（因为可能级联删除了子文件夹和文件）
    await fetchFolders();
    await fetchFiles();
  }, [fetchFolders, fetchFiles]);

  // 重命名文件夹
  const renameFolder = useCallback(async (id: string, newName: string) => {
    const folder = folders.find(f => f.id === id);
    if (!folder) return;

    const res = await fetch(`${API_BASE}/api/folders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, parentId: folder.parentId }),
    });

    if (!res.ok) throw new Error('重命名失败');
    setFolders(prev => prev.map(f => f.id === id ? { ...f, name: newName } : f));
  }, [folders]);

  // 移动文件夹
  const moveFolder = useCallback(async (folderId: string, newParentId: string | null) => {
    const folder = folders.find(f => f.id === folderId);
    if (!folder) return;

    const res = await fetch(`${API_BASE}/api/folders/${folderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: folder.name, parentId: newParentId }),
    });

    if (!res.ok) throw new Error('移动失败');
    setFolders(prev => prev.map(f => f.id === folderId ? { ...f, parentId: newParentId } : f));
  }, [folders]);

  // 获取指定文件夹下的文件
  const getFilesByFolder = useCallback((folderId: string | null): FileItem[] => {
    return files.filter(f => f.folderId === folderId);
  }, [files]);

  // 获取子文件夹
  const getChildFolders = useCallback((parentId: string | null): Folder[] => {
    return folders.filter(f => f.parentId === parentId);
  }, [folders]);

  // 获取文件夹路径（面包屑）
  const getFolderPath = useCallback((folderId: string | null): { id: string | null; name: string }[] => {
    const path: { id: string | null; name: string }[] = [];
    let currentId: string | null = folderId;

    while (currentId) {
      const folder = folders.find(f => f.id === currentId);
      if (folder) {
        path.unshift({ id: folder.id, name: folder.name });
        currentId = folder.parentId;
      } else {
        break;
      }
    }

    return path;
  }, [folders]);

  // 获取文件夹统计
  const getFolderStats = useCallback((folderId: string | null): { fileCount: number; subFolderCount: number } => {
    const fileCount = files.filter(f => f.folderId === folderId).length;
    const subFolderCount = folders.filter(f => f.parentId === folderId).length;
    return { fileCount, subFolderCount };
  }, [files, folders]);

  // 搜索文件
  const searchFiles = useCallback((keyword: string): FileItem[] => {
    if (!keyword.trim()) return files;
    return files.filter(f => f.name.toLowerCase().includes(keyword.toLowerCase()));
  }, [files]);

  // 移动文件
  const moveFile = useCallback(async (fileId: string, folderId: string | null) => {
    const res = await fetch(`${API_BASE}/api/files/${fileId}/move`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folderId }),
    });

    if (!res.ok) throw new Error('移动文件失败');
    setFiles(prev => prev.map(f => f.id === fileId ? { ...f, folderId } : f));
  }, []);

  return {
    files,
    folders,
    isLoaded,
    addFile,
    deleteFile,
    addFolder,
    deleteFolder,
    renameFolder,
    moveFolder,
    getFilesByFolder,
    getChildFolders,
    getFolderPath,
    getFolderStats,
    searchFiles,
    moveFile,
    formatFileSize,
  };
}
