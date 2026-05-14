import { useState, useMemo } from 'react';
import { 
  Search, 
  Upload, 
  ChevronRight, 
  Library,
  Menu,
  X
} from 'lucide-react';
import { FolderTree } from '@/sections/FolderTree';
import { FileList } from '@/sections/FileList';
import { FileUpload } from '@/sections/FileUpload';
import { FilePreview } from '@/sections/FilePreview';
import { useFileStorage } from '@/hooks/useFileStorage';
import type { FileItem, BreadcrumbItem } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Toaster, toast } from 'sonner';

function App() {
  const {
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
    getFolderPath,
    getFolderStats,
    searchFiles,
    moveFile,
    formatFileSize,
  } = useFileStorage();

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // 默认关闭侧边栏（移动端）

  // 获取面包屑路径
  const breadcrumbPath: BreadcrumbItem[] = useMemo(() => {
    if (searchKeyword) {
      return [{ id: null, name: '搜索结果' }];
    }
    const path = getFolderPath(currentFolderId);
    // 如果没有选中文件夹，显示提示
    if (path.length === 0) {
      return [{ id: null, name: '请选择文件夹' }];
    }
    return path;
  }, [currentFolderId, searchKeyword, getFolderPath]);

  // 获取当前显示的文件列表
  const displayFiles = useMemo(() => {
    if (searchKeyword) {
      return searchFiles(searchKeyword);
    }
    return getFilesByFolder(currentFolderId);
  }, [files, currentFolderId, searchKeyword, getFilesByFolder, searchFiles]);

  // 获取当前文件夹统计
  const currentStats = useMemo(() => {
    return getFolderStats(currentFolderId);
  }, [files, folders, currentFolderId, getFolderStats]);

  // 处理文件上传
  const handleUpload = async (file: File, folderId: string | null) => {
    try {
      await addFile(file, folderId);
      toast.success(`"${file.name}" 上传成功！`);
    } catch (error) {
      toast.error(`"${file.name}" 上传失败`);
      throw error;
    }
  };

  // 处理文件删除
  const handleDelete = (id: string) => {
    const file = files.find(f => f.id === id);
    if (file) {
      deleteFile(id);
      toast.success(`"${file.name}" 已删除`);
    }
  };

  // 处理文件夹切换
  const handleFolderSelect = (folderId: string | null) => {
    setCurrentFolderId(folderId);
    setSearchKeyword('');
    // 移动端选择文件夹后关闭侧边栏
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  // 处理面包屑导航
  const handleBreadcrumbClick = (item: BreadcrumbItem) => {
    setCurrentFolderId(item.id);
    setSearchKeyword('');
  };

  // 处理搜索
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchKeyword(value);
    if (value) {
      setCurrentFolderId(null);
    }
  };

  if (!isLoaded) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-purple-600 flex items-center justify-center">
          <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'rgba(255, 255, 255, 0.95)',
            border: '1px solid rgba(212, 172, 254, 0.3)',
            borderRadius: '12px',
          },
        }}
      />

      {/* Header */}
      <header className="h-12 sm:h-14 bg-white border-b border-gray-200 flex items-center px-3 sm:px-4 gap-2 sm:gap-4 flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 text-gray-600"
          >
            {isSidebarOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-purple-600 flex items-center justify-center">
            <Library className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
          </div>
          <span className="font-semibold text-gray-800 text-sm sm:text-base hidden sm:inline">资料管理平台</span>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="搜索资料..."
              value={searchKeyword}
              onChange={handleSearch}
              className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-1.5 sm:py-2 text-sm rounded-lg border-gray-200 bg-gray-50 focus:bg-white focus:border-purple-300"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <Button
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-1 sm:gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-2 sm:px-4 py-1.5 sm:py-2"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">上传</span>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar - Folder Tree */}
        <aside 
          className={`absolute lg:relative z-20 h-full bg-gray-50 border-r border-gray-200 transition-all duration-300 flex-shrink-0 overflow-hidden ${
            isSidebarOpen ? 'w-60 sm:w-64 translate-x-0' : 'w-0 -translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="h-full w-60 sm:w-64">
            <FolderTree
              folders={folders}
              currentFolderId={currentFolderId}
              onFolderSelect={handleFolderSelect}
              onAddFolder={addFolder}
              onDeleteFolder={deleteFolder}
              onRenameFolder={renameFolder}
              onMoveFolder={moveFolder}
              getFolderStats={getFolderStats}
            />
          </div>
        </aside>

        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div 
            className="absolute inset-0 bg-black/20 z-10 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-white">
          {/* Breadcrumb */}
          <div className="h-10 sm:h-12 border-b border-gray-200 flex items-center px-3 sm:px-4 gap-1 sm:gap-2 flex-shrink-0 bg-white overflow-x-auto scrollbar-hide">
            {breadcrumbPath.map((item, index) => (
              <div key={item.id || 'root'} className="flex items-center flex-shrink-0">
                {index > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 mx-0.5 sm:mx-1" />
                )}
                <button
                  onClick={() => handleBreadcrumbClick(item)}
                  className={`text-xs sm:text-sm hover:text-purple-600 transition-colors whitespace-nowrap ${
                    index === breadcrumbPath.length - 1
                      ? 'text-gray-900 font-medium'
                      : 'text-gray-500'
                  }`}
                >
                  {item.name}
                </button>
              </div>
            ))}
            {!searchKeyword && (
              <span className="ml-auto text-xs sm:text-sm text-gray-400 flex-shrink-0">
                {currentStats.fileCount} 个文件
              </span>
            )}
          </div>

          {/* File List */}
          <div className="flex-1 overflow-hidden">
            <FileList
              files={displayFiles}
              folders={folders}
              onPreview={setPreviewFile}
              onDelete={handleDelete}
              onMove={moveFile}
              formatFileSize={formatFileSize}
            />
          </div>
        </main>
      </div>

      {/* Upload Dialog */}
      <FileUpload
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUpload={handleUpload}
        currentFolderId={currentFolderId}
        folders={folders}
      />

      {/* Preview Dialog */}
      <FilePreview
        file={previewFile}
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
        formatFileSize={formatFileSize}
      />
    </div>
  );
}

export default App;
