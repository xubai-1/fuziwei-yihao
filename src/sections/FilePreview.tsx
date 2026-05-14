import { useEffect, useRef } from 'react';
import { FileText, Image, Video, File } from 'lucide-react';
import type { FileItem } from '@/types';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

interface FilePreviewProps {
  file: FileItem | null;
  isOpen: boolean;
  onClose: () => void;
  formatFileSize: (bytes: number) => string;
}

const getFileIcon = (type: string) => {
  if (type === 'image') return Image;
  if (type === 'video') return Video;
  if (type === 'document') return FileText;
  return File;
};

export function FilePreview({ file, isOpen, onClose, formatFileSize }: FilePreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isOpen && videoRef.current) {
      videoRef.current.pause();
    }
  }, [isOpen]);

  if (!file) return null;

  const Icon = getFileIcon(file.type);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = file.url;
    a.download = file.name;
    a.click();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="p-0 bg-white border-gray-200 overflow-hidden"
        style={{
          maxWidth: '95vw',
          width: 'auto',
          minWidth: '300px',
          padding: 0,
        }}
      >
        {/* Custom Header - 没有下载按钮 */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3 flex-1 min-w-0 pr-4">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <Icon className="w-4 h-4 text-purple-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-gray-900 text-sm font-medium truncate" title={file.name}>
                {file.name}
              </h3>
              <p className="text-xs text-gray-400">
                {formatFileSize(file.size)} · {formatDate(file.uploadTime)}
              </p>
            </div>
          </div>
        </div>

        {/* Content - 居中显示 */}
        <div className="flex items-center justify-center bg-gray-50/50 p-3 sm:p-4" style={{ minHeight: '150px' }}>
          {file.type === 'image' ? (
            <div className="flex items-center justify-center w-full">
              <img
                src={file.url}
                alt={file.name}
                className="max-w-full max-h-[50vh] sm:max-h-[70vh] object-contain rounded-lg shadow-sm"
                style={{
                  maxWidth: 'min(100%, 1200px)',
                }}
              />
            </div>
          ) : file.type === 'video' ? (
            <div className="flex items-center justify-center w-full">
              <video
                ref={videoRef}
                src={file.url}
                controls
                className="max-w-full max-h-[50vh] sm:max-h-[70vh] rounded-lg shadow-sm"
                style={{
                  maxWidth: 'min(100%, 900px)',
                }}
                autoPlay
              />
            </div>
          ) : file.type === 'document' ? (
            <div className="flex flex-col items-center justify-center py-8 sm:py-12 px-4 sm:px-8">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center mb-4 sm:mb-5">
                <FileText className="w-10 h-10 sm:w-12 sm:h-12 text-purple-600" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1 text-center">
                {file.name}
              </h3>
              <p className="text-gray-500 text-xs sm:text-sm mb-4 sm:mb-6">
                文档文件 · {formatFileSize(file.size)}
              </p>
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors shadow-md text-sm"
              >
                下载查看
              </button>
              {file.url.startsWith('data:text') && (
                <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-white rounded-lg max-w-lg w-full border border-gray-200">
                  <pre className="text-xs sm:text-sm text-gray-700 whitespace-pre-wrap break-all max-h-40 sm:max-h-60 overflow-auto">
                    {atob(file.url.split(',')[1] || '')}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 sm:py-12 px-4 sm:px-8">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center mb-4 sm:mb-5">
                <File className="w-10 h-10 sm:w-12 sm:h-12 text-purple-600" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1 text-center">
                {file.name}
              </h3>
              <p className="text-gray-500 text-xs sm:text-sm mb-4 sm:mb-6">
                其他文件 · {formatFileSize(file.size)}
              </p>
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors shadow-md text-sm"
              >
                下载文件
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
