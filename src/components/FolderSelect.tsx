import { useState } from 'react';
import { ChevronRight, Folder as FolderIcon, FolderOpen } from 'lucide-react';
import type { Folder } from '@/types';

interface FolderSelectProps {
  folders: Folder[];
  selectedFolderId: string | null;
  onSelect: (folderId: string | null) => void;
  excludeFolderId?: string | null; // 用于排除某些文件夹（如重命名时不能选自己）
}

interface FolderNodeProps {
  folder: Folder;
  level: number;
  selectedFolderId: string | null;
  onSelect: (folderId: string | null) => void;
  childFolders: Folder[];
  allFolders: Folder[];
  excludeFolderId?: string | null;
}

function FolderNode({
  folder,
  level,
  selectedFolderId,
  onSelect,
  childFolders,
  allFolders,
  excludeFolderId,
}: FolderNodeProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const isSelected = selectedFolderId === folder.id;
  const isExcluded = excludeFolderId === folder.id;
  const hasChildren = childFolders.length > 0;

  if (isExcluded) return null;

  return (
    <div>
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all duration-200 ${
          isSelected
            ? 'bg-purple-100 text-purple-700'
            : 'hover:bg-gray-100 text-gray-700'
        }`}
        style={{ paddingLeft: `${level * 20 + 12}px` }}
        onClick={() => onSelect(folder.id)}
      >
        {/* Expand/Collapse Button */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="w-5 h-5 flex items-center justify-center rounded hover:bg-gray-200 transition-colors flex-shrink-0"
          >
            <ChevronRight
              className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
            />
          </button>
        ) : (
          <span className="w-5 flex-shrink-0" />
        )}

        {/* Folder Icon */}
        {isSelected ? (
          <FolderOpen className="w-5 h-5 flex-shrink-0 text-purple-600" />
        ) : (
          <FolderIcon className="w-5 h-5 flex-shrink-0 text-gray-400" />
        )}

        {/* Folder Name */}
        <span className={`flex-1 text-sm truncate ${isSelected ? 'font-medium' : ''}`}>
          {folder.name}
        </span>

        {/* Selected Indicator */}
        {isSelected && (
          <span className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0" />
        )}
      </div>

      {/* Child Folders */}
      {isExpanded && hasChildren && (
        <div>
          {childFolders.map((child) => (
            <FolderNode
              key={child.id}
              folder={child}
              level={level + 1}
              selectedFolderId={selectedFolderId}
              onSelect={onSelect}
              childFolders={allFolders.filter((f) => f.parentId === child.id)}
              allFolders={allFolders}
              excludeFolderId={excludeFolderId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FolderSelect({
  folders,
  selectedFolderId,
  onSelect,
  excludeFolderId,
}: FolderSelectProps) {
  // 获取一级文件夹（parentId === null）
  const rootFolders = folders.filter((f) => f.parentId === null);

  return (
    <div className="border border-gray-200 rounded-lg bg-white max-h-64 overflow-y-auto">
      {/* Folder Tree - 直接从一级文件夹开始 */}
      {rootFolders.map((folder) => (
        <FolderNode
          key={folder.id}
          folder={folder}
          level={0}
          selectedFolderId={selectedFolderId}
          onSelect={onSelect}
          childFolders={folders.filter((f) => f.parentId === folder.id)}
          allFolders={folders}
          excludeFolderId={excludeFolderId}
        />
      ))}
    </div>
  );
}
