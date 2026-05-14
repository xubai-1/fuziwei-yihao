export type FileType = 'image' | 'video' | 'document' | 'other';

export interface FileItem {
  id: string;
  name: string;
  type: FileType;
  size: number;
  url: string;
  thumbnail?: string;
  uploadTime: number;
  folderId: string | null; // 所属文件夹ID
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // null 表示根目录
  icon?: string;
  createdAt: number;
}

// 面包屑路径项
export interface BreadcrumbItem {
  id: string | null;
  name: string;
}
