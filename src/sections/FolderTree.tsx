import { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  BookOpen,
  FlaskConical,
  FolderOpen,
  MoreHorizontal,
  Folder as FolderIcon,
  FileText,
  Search,
  Plus,
  Trash2,
  Edit3,
  MoreVertical,
  Move,
} from 'lucide-react';
import type { Folder } from '@/types';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FolderSelect } from '@/components/FolderSelect';

interface FolderTreeProps {
  folders: Folder[];
  currentFolderId: string | null;
  onFolderSelect: (folderId: string | null) => void;
  onAddFolder: (name: string, parentId: string | null) => void;
  onDeleteFolder: (id: string) => void;
  onRenameFolder: (id: string, newName: string) => void;
  onMoveFolder: (folderId: string, newParentId: string | null) => void;
  getFolderStats: (folderId: string | null) => { fileCount: number; subFolderCount: number };
}

const iconMap: Record<string, React.ElementType> = {
  BookOpen,
  FlaskConical,
  FolderOpen,
  MoreHorizontal,
  Folder: FolderIcon,
  FileText,
  Search,
};

interface FolderNodeProps {
  folder: Folder;
  level: number;
  currentFolderId: string | null;
  onFolderSelect: (folderId: string | null) => void;
  childFolders: Folder[];
  allFolders: Folder[];
  onAddFolder: (name: string, parentId: string | null) => void;
  onDeleteFolder: (id: string) => void;
  onRenameFolder: (id: string, newName: string) => void;
  onMoveFolder: (folderId: string, newParentId: string | null) => void;
  getFolderStats: (folderId: string | null) => { fileCount: number; subFolderCount: number };
}

function FolderNode({
  folder,
  level,
  currentFolderId,
  onFolderSelect,
  childFolders,
  allFolders,
  onAddFolder,
  onDeleteFolder,
  onRenameFolder,
  onMoveFolder,
  getFolderStats,
}: FolderNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level < 1);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(folder.name);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showMoveDialog, setShowMoveDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [parentFolderId, setParentFolderId] = useState<string | null>(folder.id);
  const [moveTargetFolderId, setMoveTargetFolderId] = useState<string | null>(null);

  const Icon = iconMap[folder.icon || 'Folder'] || FolderIcon;
  const isActive = currentFolderId === folder.id;
  const stats = getFolderStats(folder.id);
  const hasChildren = childFolders.length > 0;

  const handleRename = () => {
    if (newName.trim() && newName !== folder.name) {
      onRenameFolder(folder.id, newName.trim());
    }
    setIsRenaming(false);
  };

  const handleAddSubFolder = () => {
    if (newFolderName.trim()) {
      onAddFolder(newFolderName.trim(), parentFolderId);
      setNewFolderName('');
      setShowAddDialog(false);
      setIsExpanded(true);
    }
  };

  const handleMove = () => {
    if (moveTargetFolderId !== undefined) {
      onMoveFolder(folder.id, moveTargetFolderId);
      setShowMoveDialog(false);
      setMoveTargetFolderId(null);
    }
  };

  return (
    <div>
      <div
        className={`group flex items-center gap-1 px-2 py-2 rounded-lg cursor-pointer transition-all duration-200 ${
          isActive
            ? 'bg-purple-100 text-purple-900'
            : 'hover:bg-purple-50/70 text-gray-700'
        }`}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={() => onFolderSelect(folder.id)}
      >
        {/* Expand/Collapse Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (hasChildren) setIsExpanded(!isExpanded);
          }}
          className={`w-5 h-5 flex items-center justify-center rounded hover:bg-purple-200/50 transition-colors flex-shrink-0 ${
            hasChildren ? 'visible' : 'invisible'
          }`}
        >
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Folder Icon */}
        <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-purple-600' : 'text-gray-500'}`} />

        {/* Folder Name */}
        {isRenaming ? (
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') handleRename();
              if (e.key === 'Escape') {
                setNewName(folder.name);
                setIsRenaming(false);
              }
            }}
            autoFocus
            className="h-7 text-sm py-0 px-1 flex-1 min-w-0"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="flex-1 text-sm truncate select-none min-w-0">{folder.name}</span>
        )}

        {/* Total Count (files + subfolders) */}
        <span className={`text-xs flex-shrink-0 ${isActive ? 'text-purple-500' : 'text-gray-400'}`}>
          {stats.fileCount + stats.subFolderCount}
        </span>

        {/* Actions Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-purple-200/50 transition-all flex-shrink-0"
            >
              <MoreVertical className="w-3 h-3" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-white border-gray-200">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setParentFolderId(folder.id);
                setShowAddDialog(true);
              }}
              className="text-gray-700 hover:bg-purple-50 cursor-pointer text-sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              新建子文件夹
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setMoveTargetFolderId(folder.parentId);
                setShowMoveDialog(true);
              }}
              className="text-gray-700 hover:bg-purple-50 cursor-pointer text-sm"
            >
              <Move className="w-4 h-4 mr-2" />
              移动到
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setIsRenaming(true);
              }}
              className="text-gray-700 hover:bg-purple-50 cursor-pointer text-sm"
            >
              <Edit3 className="w-4 h-4 mr-2" />
              重命名
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onDeleteFolder(folder.id);
              }}
              className="text-red-600 hover:bg-red-50 cursor-pointer text-sm"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              删除
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Child Folders */}
      {isExpanded && hasChildren && (
        <div>
          {childFolders.map((child) => (
            <FolderNode
              key={child.id}
              folder={child}
              level={level + 1}
              currentFolderId={currentFolderId}
              onFolderSelect={onFolderSelect}
              childFolders={allFolders.filter((f) => f.parentId === child.id)}
              allFolders={allFolders}
              onAddFolder={onAddFolder}
              onDeleteFolder={onDeleteFolder}
              onRenameFolder={onRenameFolder}
              onMoveFolder={onMoveFolder}
              getFolderStats={getFolderStats}
            />
          ))}
        </div>
      )}

      {/* Add Subfolder Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-md w-[90vw] max-w-[90vw] sm:w-auto bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900 text-base sm:text-lg">新建文件夹</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-gray-500 mb-2 block">文件夹名称</label>
              <Input
                placeholder="输入文件夹名称"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSubFolder()}
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-2 block">放在哪个目录</label>
              <FolderSelect
                folders={allFolders}
                selectedFolderId={parentFolderId}
                onSelect={setParentFolderId}
              />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleAddSubFolder} disabled={!newFolderName.trim()}>
                确定
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Move Folder Dialog */}
      <Dialog open={showMoveDialog} onOpenChange={setShowMoveDialog}>
        <DialogContent className="sm:max-w-md w-[90vw] max-w-[90vw] sm:w-auto bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900 text-base sm:text-lg">移动到</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-gray-500 mb-2 block">选择目标文件夹</label>
              <FolderSelect
                folders={allFolders}
                selectedFolderId={moveTargetFolderId}
                onSelect={setMoveTargetFolderId}
                excludeFolderId={folder.id}
              />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleMove}>
                确定
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function FolderTree({
  folders,
  currentFolderId,
  onFolderSelect,
  onAddFolder,
  onDeleteFolder,
  onRenameFolder,
  onMoveFolder,
  getFolderStats,
}: FolderTreeProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [parentFolderId, setParentFolderId] = useState<string | null>(null);

  // 过滤掉旧的 'root' 文件夹，获取一级文件夹（parentId === null）
  const filteredFolders = folders.filter((f) => f.id !== 'root');
  const rootFolders = filteredFolders.filter((f) => f.parentId === null);

  const handleAddFolder = () => {
    if (newFolderName.trim()) {
      // 使用当前选中的文件夹作为父目录，如果没有选中则放在一级
      const targetParentId = parentFolderId !== null ? parentFolderId : currentFolderId;
      onAddFolder(newFolderName.trim(), targetParentId);
      setNewFolderName('');
      setParentFolderId(null);
      setShowAddDialog(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-gray-200">
        <span className="font-semibold text-gray-700 text-sm sm:text-base">文件夹</span>
        <button
          onClick={() => {
            // 默认使用当前选中的文件夹作为父目录
            setParentFolderId(currentFolderId);
            setShowAddDialog(true);
          }}
          className="p-1.5 rounded-lg hover:bg-purple-100 text-gray-500 hover:text-purple-600 transition-colors"
          title="新建文件夹"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto py-2">
        {rootFolders.map((folder) => (
          <FolderNode
            key={folder.id}
            folder={folder}
            level={0}
            currentFolderId={currentFolderId}
            onFolderSelect={onFolderSelect}
            childFolders={filteredFolders.filter((f) => f.parentId === folder.id)}
            allFolders={filteredFolders}
            onAddFolder={onAddFolder}
            onDeleteFolder={onDeleteFolder}
            onRenameFolder={onRenameFolder}
            onMoveFolder={onMoveFolder}
            getFolderStats={getFolderStats}
          />
        ))}
      </div>

      {/* Add Folder Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-md w-[90vw] max-w-[90vw] sm:w-auto bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900 text-base sm:text-lg">新建文件夹</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-gray-500 mb-2 block">文件夹名称</label>
              <Input
                placeholder="输入文件夹名称"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddFolder()}
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-2 block">放在哪个目录</label>
              <FolderSelect
                folders={filteredFolders}
                selectedFolderId={parentFolderId}
                onSelect={setParentFolderId}
              />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleAddFolder} disabled={!newFolderName.trim()}>
                确定
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
