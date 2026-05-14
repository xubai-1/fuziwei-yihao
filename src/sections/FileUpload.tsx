import { useState, useRef, useEffect } from 'react';
import { Upload, X, File, Image, Video, FileText, Check } from 'lucide-react';
import type { Folder as FolderType } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { FolderSelect } from '@/components/FolderSelect';

interface FileUploadProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File, folderId: string | null) => Promise<void>;
  currentFolderId: string | null;
  folders: FolderType[];
}

interface UploadFile {
  file: File;
  id: string;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  targetFolderId: string | null;
}

const getFileIcon = (type: string) => {
  if (type.startsWith('image/')) return Image;
  if (type.startsWith('video/')) return Video;
  if (type.includes('pdf') || type.includes('doc') || type.includes('txt')) return FileText;
  return File;
};

export function FileUpload({ isOpen, onClose, onUpload, currentFolderId, folders }: FileUploadProps) {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [targetFolderId, setTargetFolderId] = useState<string | null>(currentFolderId);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 当对话框打开时，同步当前文件夹
  useEffect(() => {
    if (isOpen) {
      setTargetFolderId(currentFolderId);
    }
  }, [isOpen, currentFolderId]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    addFiles(files, targetFolderId);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    addFiles(files, targetFolderId);
  };

  const addFiles = (files: File[], folderId: string | null) => {
    const newFiles: UploadFile[] = files.map((file) => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      progress: 0,
      status: 'pending',
      targetFolderId: folderId,
    }));

    setUploadFiles((prev) => [...prev, ...newFiles]);

    // 自动开始上传
    newFiles.forEach((uploadFile) => {
      startUpload(uploadFile);
    });
  };

  const startUpload = async (uploadFile: UploadFile) => {
    setUploadFiles((prev) =>
      prev.map((f) => (f.id === uploadFile.id ? { ...f, status: 'uploading' } : f))
    );

    // 模拟进度
    const progressInterval = setInterval(() => {
      setUploadFiles((prev) =>
        prev.map((f) => {
          if (f.id === uploadFile.id && f.progress < 90) {
            return { ...f, progress: f.progress + Math.random() * 20 };
          }
          return f;
        })
      );
    }, 200);

    try {
      await onUpload(uploadFile.file, uploadFile.targetFolderId);
      clearInterval(progressInterval);
      setUploadFiles((prev) =>
        prev.map((f) => (f.id === uploadFile.id ? { ...f, progress: 100, status: 'completed' } : f))
      );
    } catch (error) {
      clearInterval(progressInterval);
      setUploadFiles((prev) =>
        prev.map((f) => (f.id === uploadFile.id ? { ...f, status: 'error' } : f))
      );
    }
  };

  const removeFile = (id: string) => {
    setUploadFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClose = () => {
    setUploadFiles([]);
    onClose();
  };

  // 过滤掉旧的 'root' 文件夹
  const filteredFolders = folders.filter((f) => f.id !== 'root');

  // 获取当前文件夹名称
  const getFolderName = (folderId: string | null) => {
    if (folderId === null) return '请选择文件夹';
    const folder = filteredFolders.find((f) => f.id === folderId);
    return folder ? folder.name : '请选择文件夹';
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-lg w-[90vw] max-w-[90vw] sm:w-auto bg-white border-gray-200">
        <DialogHeader>
          <DialogTitle className="text-gray-900 flex items-center gap-2">
            <Upload className="w-5 h-5" />
            上传资料
          </DialogTitle>
        </DialogHeader>

        {/* Target Folder Selection */}
        <div className="mt-4 space-y-3">
          <div>
            <label className="text-sm text-gray-500 mb-2 block">上传到</label>
            <div className="p-3 bg-purple-50 rounded-lg">
              <span className="text-sm text-purple-700 font-medium">
                {getFolderName(targetFolderId)}
              </span>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-500 mb-2 block">选择目录</label>
            <FolderSelect
              folders={filteredFolders}
              selectedFolderId={targetFolderId}
              onSelect={setTargetFolderId}
            />
          </div>
        </div>

        {/* Drop Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`mt-4 border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-300 ${
            isDragging
              ? 'border-purple-500 bg-purple-50'
              : 'border-gray-200 hover:border-purple-400 hover:bg-purple-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-3 sm:mb-4 rounded-xl bg-purple-100 flex items-center justify-center">
            <Upload className="w-6 h-6 sm:w-7 sm:h-7 text-purple-600" />
          </div>
          <p className="text-gray-700 font-medium mb-1 text-sm sm:text-base">
            点击或拖拽文件到此处
          </p>
          <p className="text-gray-400 text-xs sm:text-sm">
            支持图片、视频、文档等多种格式
          </p>
        </div>

        {/* File List */}
        {uploadFiles.length > 0 && (
          <div className="mt-4 space-y-2 max-h-40 sm:max-h-48 overflow-y-auto">
            {uploadFiles.map((uploadFile) => {
              const Icon = getFileIcon(uploadFile.file.type);
              const targetFolderName = uploadFile.targetFolderId
                ? filteredFolders.find((f) => f.id === uploadFile.targetFolderId)?.name ||
                  uploadFile.targetFolderId
                : '请选择文件夹';

              return (
                <div
                  key={uploadFile.id}
                  className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-100"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Icon className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-gray-700 truncate">
                      {uploadFile.file.name}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      目标文件夹: {targetFolderName}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Progress value={uploadFile.progress} className="h-1.5 flex-1" />
                      <span className="text-xs text-gray-500 w-8 sm:w-10 text-right">
                        {uploadFile.status === 'completed' ? (
                          <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 inline" />
                        ) : uploadFile.status === 'error' ? (
                          <span className="text-red-500 text-xs">失败</span>
                        ) : (
                          `${Math.round(uploadFile.progress)}%`
                        )}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFile(uploadFile.id)}
                    className="p-1 sm:p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            className="border-gray-200 text-gray-600 hover:bg-gray-50 text-sm sm:text-base"
          >
            完成
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
