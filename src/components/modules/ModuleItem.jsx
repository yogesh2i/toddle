import { useState, useEffect, useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';

const ModuleItem = ({ item, onDelete, onEdit, moveItem, index = 0 }) => {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const optionsMenuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = event => {
      if (
        optionsMenuRef.current &&
        !optionsMenuRef.current.contains(event.target)
      ) {
        setIsOptionsOpen(false);
      }
    };

    if (isOptionsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOptionsOpen]);

  const handleDelete = e => {
    e.stopPropagation();
    onDelete(item.id);
    setIsOptionsOpen(false);
  };

  const handleEdit = e => {
    e.stopPropagation();
    onEdit(item);
    setIsOptionsOpen(false);
  };

  const toggleOptions = e => {
    e.stopPropagation();
    setIsOptionsOpen(!isOptionsOpen);
  };

  // Drag and drop hooks
  const [{ isDragging }, drag] = useDrag({
    type: item.type || 'resource',
    item: { ...item, index },
    collect: monitor => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: [item.type || 'resource', 'link', 'file', 'module'],
    hover: (draggedItem, monitor) => {
      if (!moveItem || draggedItem.id === item.id) return;

      // Get the mouse position
      const hoverBoundingRect = monitor.getDropResult();

      // Only trigger reordering on certain conditions to avoid excessive calls
      if (draggedItem.type === 'module' && item.type === 'module') {
        moveItem(draggedItem, item, 'main');
      } else if (draggedItem.type !== 'module' && item.type !== 'module') {
        moveItem(draggedItem, item, 'resource');
      }
    },
    collect: monitor => ({
      isOver: monitor.isOver(),
    }),
  });

  if (item.type === 'link') {
    return (
      <div
        className={`module-item link-item ${isDragging ? 'dragging' : ''} ${isOver ? 'drag-over' : ''}`}
        ref={node => drag(drop(node))}
      >
        <div className="item-content" ref={drag}>
          <div className="item-icon">
            <span className="icon-link">🔗</span>
          </div>
          <div className="item-info">
            <h4 className="item-title">{item.title}</h4>
            <a
              href={item.url}
              className="item-url"
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.url}
            </a>
          </div>
        </div>
        <div className="item-actions">
          <button className="btn-options" onClick={toggleOptions}>
            <span className="options-icon">⋮</span>
          </button>
          {isOptionsOpen && (
            <div className="options-menu" ref={optionsMenuRef}>
              <button className="option-item" onClick={handleEdit}>
                <span className="option-icon">✏️</span>
                Edit link
              </button>
              <button className="option-item delete" onClick={handleDelete}>
                <span className="option-icon">🗑️</span>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (item.type === 'file') {
    return (
      <div
        className={`module-item file-item ${isDragging ? 'dragging' : ''} ${isOver ? 'drag-over' : ''}`}
        ref={node => drag(drop(node))}
      >
        <div className="item-content" ref={drag}>
          <div className="item-icon">
            <span className="icon-file">📄</span>
          </div>
          <div className="item-info">
            <h4 className="item-title">{item.title}</h4>
            <p className="item-details">
              {item.fileName} ({Math.round(item.fileSize / 1024)} KB)
            </p>
          </div>
        </div>
        <div className="item-actions">
          <button className="btn-options" onClick={toggleOptions}>
            <span className="options-icon">⋮</span>
          </button>
          {isOptionsOpen && (
            <div className="options-menu" ref={optionsMenuRef}>
              <button className="option-item" onClick={handleEdit}>
                <span className="option-icon">✏️</span>
                Edit file
              </button>
              <button className="option-item delete" onClick={handleDelete}>
                <span className="option-icon">🗑️</span>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null; // Fallback for unknown item types
};

export default ModuleItem;
