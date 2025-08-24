import { useState, useEffect, useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';

import ModuleItem from './ModuleItem';

const ModuleCard = ({
  module,
  onEdit,
  onDelete,
  items = [],
  onAddItem,
  onDeleteItem,
  onEditItem,
  forceExpanded = false, // New prop to force expansion for search results
  moduleRef, // Ref for scroll tracking
  onExpansionChange, // New prop to notify parent of expansion changes
  moveItem,
  dropToModule,
}) => {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  const addMenuRef = useRef(null);
  const optionsMenuRef = useRef(null);

  const moduleItems = items.filter(item => item.moduleId === module.id);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = event => {
      if (addMenuRef.current && !addMenuRef.current.contains(event.target)) {
        setIsAddMenuOpen(false);
      }
      if (
        optionsMenuRef.current &&
        !optionsMenuRef.current.contains(event.target)
      ) {
        setIsOptionsOpen(false);
      }
    };

    if (isAddMenuOpen || isOptionsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isAddMenuOpen, isOptionsOpen]);

  // Handle forced expansion for search results
  useEffect(() => {
    console.log(
      'ModuleCard forceExpanded changed:',
      forceExpanded,
      'for module:',
      module.id
    );
    if (forceExpanded) {
      console.log('Setting isExpanded to true for module:', module.id);
      setIsExpanded(true);
    }
  }, [forceExpanded, module.id]);

  const toggleOptions = e => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
    setIsOptionsOpen(!isOptionsOpen);
  };

  const toggleExpanded = () => {
    const newExpandedState = !isExpanded;
    setIsExpanded(newExpandedState);
    // Notify parent about expansion change
    if (onExpansionChange) {
      onExpansionChange(module.id, newExpandedState);
    }
  };

  const handleEdit = () => {
    onEdit(module);
    setIsOptionsOpen(false);
  };

  const handleDelete = () => {
    onDelete(module.id);
    setIsOptionsOpen(false);
  };

  const toggleAddMenu = e => {
    e.stopPropagation();
    setIsAddMenuOpen(!isAddMenuOpen);
  };

  const handleAddClick = type => {
    onAddItem(module.id, type);
    setIsAddMenuOpen(false);
  };

  // Drag and drop hooks
  const [{ isDragging }, drag] = useDrag({
    type: 'module',
    item: { ...module, type: 'module' },
    collect: monitor => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: ['link', 'file', 'module'],
    hover: (draggedItem, monitor) => {
      if (!moveItem || draggedItem.id === module.id) return;

      if (draggedItem.type === 'module') {
        // Module reordering
        moveItem(draggedItem, module, 'main');
      }
    },
    drop: item => {
      if (item.type !== 'module' && item.moduleId !== module.id) {
        dropToModule(item, module.id);
      }
    },
    collect: monitor => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div
      className={`module-card-container ${isDragging ? 'dragging' : ''} ${isOver ? 'drag-over' : ''}`}
      ref={node => {
        drag(drop(node));
        if (moduleRef) moduleRef(node);
      }}
    >
      <div className="module-card" onClick={toggleExpanded}>
        <div className="module-content">
          <div className="module-icon">
            <span className={`icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
          </div>
          <div className="module-info">
            <h3 className="module-title">{module.name}</h3>
            <p className="module-subtitle">
              {moduleItems.length === 0
                ? 'Add items to this module'
                : `${moduleItems.length} item${moduleItems.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
        <div className="module-actions">
          <button className="btn-options" onClick={toggleOptions}>
            <span className="options-icon">⋮</span>
          </button>
          {isOptionsOpen && (
            <div className="options-menu" ref={optionsMenuRef}>
              <button className="option-item" onClick={handleEdit}>
                <span className="option-icon">✏️</span>
                Edit module name
              </button>
              <button className="option-item delete" onClick={handleDelete}>
                <span className="option-icon">🗑️</span>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      {isExpanded && (
        <div className="module-content-expanded">
          {moduleItems.length === 0 ? (
            <div className="empty-module-content">
              <p className="empty-module-message">
                No content added to this module yet.
              </p>
              <div className="add-item-container">
                <button className="add-item-button" onClick={toggleAddMenu}>
                  <span className="add-icon">+</span> Add item
                </button>
                {isAddMenuOpen && (
                  <div className="add-item-menu" ref={addMenuRef}>
                    <button
                      className="add-item-option"
                      onClick={() => handleAddClick('link')}
                    >
                      <span className="item-icon">🔗</span>
                      Add a link
                    </button>
                    <button
                      className="add-item-option"
                      onClick={() => handleAddClick('file')}
                    >
                      <span className="item-icon">⬆️</span>
                      Upload file
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="module-items">
              <div className="module-items-list">
                {moduleItems.map((item, index) => (
                  <ModuleItem
                    key={item.id}
                    item={item}
                    onDelete={onDeleteItem}
                    onEdit={onEditItem}
                    moveItem={moveItem}
                    index={index}
                  />
                ))}
              </div>
              <div className="add-item-container">
                <button className="add-item-button" onClick={toggleAddMenu}>
                  <span className="add-icon">+</span> Add item
                </button>
                {isAddMenuOpen && (
                  <div className="add-item-menu" ref={addMenuRef}>
                    <button
                      className="add-item-option"
                      onClick={() => handleAddClick('link')}
                    >
                      <span className="item-icon">🔗</span>
                      Add a link
                    </button>
                    <button
                      className="add-item-option"
                      onClick={() => handleAddClick('file')}
                    >
                      <span className="item-icon">⬆️</span>
                      Upload file
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ModuleCard;
