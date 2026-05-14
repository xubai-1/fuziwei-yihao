import { useState } from 'react';
import { 
  FileText, 
  Image, 
  Video, 
  File, 
  MoreVertical, 
  Trash2, 
  Eye, 
  Download,
  FolderInput,
  ChevronDown,
  ChevronUp,
  ArrowUpDown
} from 'lucide-react';
import type { FileItem, Folder } from '@/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type SortField = 'name' | 'type' | 'size' | 'uploadTime';
type SortOrder = 'asc' | 'desc';

interface FileListProps {
  files: FileItem[];
  folders: Folder[];
  onPreview: (file: FileItem) => void;
  onDelete: (id: string) => void;
  onMove: (fileId: string, folderId: string | null) => void;
  formatFileSize: (bytes: number) => string;
}

const getFileIcon = (type: string) => {
  if (type === 'image') return Image;
  if (type === 'video') return Video;
  if (type === 'document') return FileText;
  return File;
};

const getFileTypeLabel = (type: string) => {
  if (type === 'image') return '图片';
  if (type === 'video') return '视频';
  if (type === 'document') return '文档';
  return '其他';
};

interface SortHeaderProps {
  label: string;
  field: SortField;
  currentField: SortField;
  currentOrder: SortOrder;
  onSort: (field: SortField) => void;
  className?: string;
}

function SortHeader({ label, field, currentField, currentOrder, onSort, className = '' }: SortHeaderProps) {
  const isActive = currentField === field;
  
  return (
    <button
      onClick={() => onSort(field)}
      className={`flex items-center gap-1 hover:text-purple-600 transition-colors ${
        isActive ? 'text-purple-600 font-medium' : 'text-gray-500'
      } ${className}`}
    >
      <span className="truncate">{label}</span>
      <ArrowUpDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
      {isActive && (
        currentOrder === 'asc' ? (
          <ChevronUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
        )
      )}
    </button>
  );
}

export function FileList({ 
  files, 
  folders, 
  onPreview, 
  onDelete, 
  onMove,
  formatFileSize 
}: FileListProps) {
  const [sortField, setSortField] = useState<SortField>('uploadTime');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [moveFileId, setMoveFileId] = useState<string | null>(null);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedFiles = [...files].sort((a, b) => {
    let comparison = 0;
    switch (sortField) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'type':
        comparison = a.type.localeCompare(b.type);
        break;
      case 'size':
        comparison = a.size - b.size;
        break;
      case 'uploadTime':
        comparison = a.uploadTime - b.uploadTime;
        break;
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleMove = (folderId: string | null) => {
    if (moveFileId) {
      onMove(moveFileId, folderId);
      setMoveFileId(null);
    }
  };

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 sm:py-20 text-gray-400">
        <div className="w-12 h-12 sm:w-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-3 sm:mb-4">
          <FileText className="w-6 h-6 sm:w-8" />
        </div>
        <p className="text-sm sm:text-base">该文件夹为空</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Table Header - Desktop */}
      <div className="hidden sm:grid grid-cols-[1fr_100px_100px_150px_50px] gap-4 px-4 py-3 border-b border-gray-200 bg-gray-50/50 text-sm">
        <SortHeader
          label="标题"
          field="name"
          currentField={sortField}
          currentOrder={sortOrder}
          onSort={handleSort}
        />
        <SortHeader
          label="类型"
          field="type"
          currentField={sortField}
          currentOrder={sortOrder}
          onSort={handleSort}
        />
        <SortHeader
          label="大小"
          field="size"
          currentField={sortField}
          currentOrder={sortOrder}
          onSort={handleSort}
        />
        <SortHeader
          label="修改时间"
          field="uploadTime"
          currentField={sortField}
          currentOrder={sortOrder}
          onSort={handleSort}
        />
        <span></span>
      </div>

      {/* Table Header - Mobile */}
      <div className="sm:hidden grid grid-cols-[1fr_80px_40px] gap-2 px-3 py-2 border-b border-gray-200 bg-gray-50/50 text-xs">
        <SortHeader
          label="标题"
          field="name"
          currentField={sortField}
          currentOrder={sortOrder}
          onSort={handleSort}
        />
        <SortHeader
          label="类型"
          field="type"
          currentField={sortField}
          currentOrder={sortOrder}
          onSort={handleSort}
          className="justify-center"
        />
        <span></span>
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto">
        {/* Desktop View */}
        <div className="hidden sm:block">
          {sortedFiles.map((file) => {
            const Icon = getFileIcon(file.type);
            return (
              <div
                key={file.id}
                className="group grid grid-cols-[1fr_100px_100px_150px_50px] gap-4 px-4 py-3 border-b border-gray-100 hover:bg-purple-50/50 transition-colors cursor-pointer"
                onClick={() => onPreview(file)}
              >
                {/* Title */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-purple-600" />
                  </div>
                  <span className="text-sm text-gray-800 truncate" title={file.name}>
                    {file.name}
                  </span>
                </div>

                {/* Type */}
                <span className="text-sm text-gray-500">
                  {getFileTypeLabel(file.type)}
                </span>

                {/* Size */}
                <span className="text-sm text-gray-500">
                  {formatFileSize(file.size)}
                </span>

                {/* Date */}
                <span className="text-sm text-gray-500">
                  {formatDate(file.uploadTime)} {formatTime(file.uploadTime)}
                </span>

                {/* Actions */}
                <div className="flex items-center justify-end">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded-lg hover:bg-purple-100 text-gray-400 hover:text-purple-600 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-white border-gray-200">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreview(file);
                        }}
                        className="text-gray-700 hover:bg-purple-50 cursor-pointer"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        预览
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          const a = document.createElement('a');
                          a.href = file.url;
                          a.download = file.name;
                          a.click();
                        }}
                        className="text-gray-700 hover:bg-purple-50 cursor-pointer"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        下载
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setMoveFileId(file.id);
                        }}
                        className="text-gray-700 hover:bg-purple-50 cursor-pointer"
                      >
                        <FolderInput className="w-4 h-4 mr-2" />
                        移动到
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(file.id);
                        }}
                        className="text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile View */}
        <div className="sm:hidden">
          {sortedFiles.map((file) => {
            const Icon = getFileIcon(file.type);
            return (
              <div
                key={file.id}
                className="group grid grid-cols-[1fr_80px_40px] gap-2 px-3 py-2.5 border-b border-gray-100 hover:bg-purple-50/50 transition-colors cursor-pointer"
                onClick={() => onPreview(file)}
              >
                {/* Title */}
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-3.5 h-3.5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-gray-800 truncate block" title={file.name}>
                      {file.name}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {formatFileSize(file.size)} · {formatDate(file.uploadTime)}
                    </span>
                  </div>
                </div>

                {/* Type */}
                <span className="text-xs text-gray-500 flex items-center justify-center">
                  {getFileTypeLabel(file.type)}
                </span>

                {/* Actions */}
                <div className="flex items-center justify-end">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded-lg hover:bg-purple-100 text-gray-400 hover:text-purple-600 transition-all"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-white border-gray-200">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreview(file);
                        }}
                        className="text-gray-700 hover:bg-purple-50 cursor-pointer text-sm"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        预览
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          const a = document.createElement('a');
                          a.href = file.url;
                          a.download = file.name;
                          a.click();
                        }}
                        className="text-gray-700 hover:bg-purple-50 cursor-pointer text-sm"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        下载
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setMoveFileId(file.id);
                        }}
                        className="text-gray-700 hover:bg-purple-50 cursor-pointer text-sm"
                      >
                        <FolderInput className="w-4 h-4 mr-2" />
                        移动到
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(file.id);
                        }}
                        className="text-red-600 hover:bg-red-50 cursor-pointer text-sm"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Move Dialog */}
      <Dialog open={!!moveFileId} onOpenChange={() => setMoveFileId(null)}>
        <DialogContent className="sm:max-w-md w-[90vw] max-w-[90vw] sm:w-auto bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900 text-base sm:text-lg">移动到</DialogTitle>
          </DialogHeader>
          <div className="mt-4 space-y-1 max-h-60 sm:max-h-80 overflow-y-auto">
            <button
              onClick={() => handleMove(null)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-purple-50 text-left transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-purple-600" />
              </div>
              <span className="text-sm text-gray-700">根目录</span>
            </button>
            {folders.filter(f => f.id !== 'root').map(folder => (
              <button
                key={folder.id}
                onClick={() => handleMove(folder.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-purple-50 text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-purple-600" />
                </div>
                <span className="text-sm text-gray-700">{folder.name}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
