import React from 'react'
import { useDrag, useDrop } from 'react-dnd'

const ItemType = {
  FOLDER: 'folder',
  FILE: 'file'
}

const FileItem = ({ item, index, onDoubleClick, onMoveFolder, currentPath }) => {
  // Both files and folders can be dragged
  const [{ isDragging }, dragRef] = useDrag({
    type: item.type === 'folder' ? ItemType.FOLDER : ItemType.FILE,
    item: () => ({ 
      name: item.name, 
      type: item.type,
      sourcePath: currentPath,
      index 
    }),
    canDrag: true,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

  // Only folders can accept drops (both files and other folders)
  const [{ isOver, canDrop }, dropRef] = useDrop({
    accept: [ItemType.FOLDER, ItemType.FILE],
    drop: (draggedItem) => {
      // Only allow dropping into folders
      if (item.type === 'folder') {
        onMoveFolder(draggedItem.name, item.name, draggedItem.sourcePath)
      }
    },
    canDrop: (draggedItem) => {
      return item.type === 'folder' && draggedItem.name !== item.name
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  })

  // Combine drag and drop refs
  const ref = (node) => {
    dragRef(node)
    dropRef(node)
  }

  const getItemClassName = () => {
    let className = `file-item ${item.type}`
    
    if (isDragging) {
      className += ' dragging'
    }
    
    if (isOver && canDrop) {
      className += ' drop-target'
    } else if (isOver && !canDrop) {
      className += ' drop-invalid'
    }
    
    return className
  }

  return (
    <div 
      ref={ref}
      className={getItemClassName()}
      onDoubleClick={() => onDoubleClick(item)}
      style={{ 
        opacity: isDragging ? 0.5 : 1,
        cursor: 'grab'
      }}
    >
      <div className="file-icon">
        {item.type === 'folder' ? '📁' : '📄'}
      </div>
      <div className="file-details">
        <div className="file-name">{item.name}</div>
        {item.type === 'file' && (
          <div className="file-size">{item.size}</div>
        )}
      </div>
    </div>
  )
}

export default FileItem
