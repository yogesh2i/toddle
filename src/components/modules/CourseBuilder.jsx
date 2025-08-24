import { useState, useEffect, useRef } from 'react';
import { DndProvider, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import EmptyState from '../ui/EmptyState';
import Header from '../ui/Header';
import Outline from '../ui/Outline';

import LinkModal from './LinkModal';
import ModuleCard from './ModuleCard';
import ModuleItem from './ModuleItem';
import ModuleModal from './ModuleModal';
import UploadModal from './UploadModal';

// Top Level Drop Zone Component
const TopLevelDropZone = ({ dropToTopLevel }) => {
  const [{ isOver }, drop] = useDrop({
    accept: ['link', 'file'],
    drop: item => {
      if (item.moduleId) {
        dropToTopLevel(item);
      }
    },
    collect: monitor => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div
      ref={drop}
      className={`top-level-drop-zone ${isOver ? 'drag-over' : ''}`}
      style={{
        minHeight: '60px',
        padding: '20px',
        margin: '20px 0',
        border: isOver ? '2px dashed #0caeba' : '2px dashed #ccc',
        borderRadius: '8px',
        backgroundColor: isOver ? '#f0fdff' : '#f9f9f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: isOver ? '#0caeba' : '#666',
        fontSize: '14px',
        fontStyle: 'italic',
        transition: 'all 0.2s ease',
      }}
    >
      {isOver
        ? 'Drop here to make this resource independent'
        : 'Drag resources here to make them independent'}
    </div>
  );
};

const CourseBuilder = () => {
  const [modules, setModules] = useState([]);
  const [items, setItems] = useState([]);
  const [allItems, setAllItems] = useState([]); // Combined list for order

  // Modal states
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Current items for editing
  const [currentModule, setCurrentModule] = useState(null);
  const [currentModuleId, setCurrentModuleId] = useState(null);
  const [currentItem, setCurrentItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeItemId, setActiveItemId] = useState(null);
  const [activeItemType, setActiveItemType] = useState(null); // 'module' or 'resource'
  const [expandedModules, setExpandedModules] = useState({}); // Track which modules are expanded
  const [isManuallySelected, setIsManuallySelected] = useState(false); // Track manual selection vs scroll

  // Refs for scroll detection
  const moduleRefs = useRef({});
  const builderContentRef = useRef(null);

  const handleAddClick = type => {
    switch (type) {
      case 'module':
        setCurrentModule(null);
        setCurrentItem(null);
        setCurrentModuleId(null);
        setIsModuleModalOpen(true);
        break;
      case 'link':
        // Global link - will be displayed at module level (not inside any module)
        setCurrentItem(null);
        setCurrentModule(null);
        setCurrentModuleId(null); // No module ID means it's a top-level item
        setIsLinkModalOpen(true);
        break;
      case 'upload':
        // Global upload - will be displayed at module level (not inside any module)
        setCurrentItem(null);
        setCurrentModule(null);
        setCurrentModuleId(null); // No module ID means it's a top-level item
        setIsUploadModalOpen(true);
        break;
      default:
        break;
    }
  };

  const handleCloseModuleModal = () => {
    setIsModuleModalOpen(false);
    setCurrentModule(null);
  };

  const handleCloseLinkModal = () => {
    setIsLinkModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleSaveModule = module => {
    if (currentModule) {
      // Edit existing module
      setModules(modules.map(m => (m.id === module.id ? module : m)));
      setAllItems(
        allItems.map(item =>
          item.id === module.id ? { ...module, type: 'module' } : item
        )
      );
    } else {
      // Add new module
      const moduleWithType = { ...module, type: 'module' };
      setModules([...modules, module]);
      setAllItems([...allItems, moduleWithType]);
    }
    setIsModuleModalOpen(false);
    setCurrentModule(null);
  };

  const handleEditModule = module => {
    setCurrentModule(module);
    setIsModuleModalOpen(true);
  };

  const handleDeleteModule = moduleId => {
    setModules(modules.filter(module => module.id !== moduleId));
    setAllItems(allItems.filter(item => item.id !== moduleId));
    // Also remove any items associated with this module
    setItems(items.filter(item => item.moduleId !== moduleId));
  };

  const handleAddItem = (moduleId, type) => {
    setCurrentModuleId(moduleId);
    setCurrentItem(null); // Reset current item when adding new
    if (type === 'link') {
      setIsLinkModalOpen(true);
    } else if (type === 'file') {
      setIsUploadModalOpen(true);
    }
  };

  const handleSaveLink = linkItem => {
    if (currentItem) {
      // Edit existing link
      setItems(items.map(item => (item.id === linkItem.id ? linkItem : item)));
      if (!linkItem.moduleId) {
        setAllItems(
          allItems.map(item => (item.id === linkItem.id ? linkItem : item))
        );
      }
    } else {
      // Add new link
      setItems([...items, linkItem]);
      if (!linkItem.moduleId) {
        setAllItems([...allItems, linkItem]);
      }
    }
    setIsLinkModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleSaveUpload = fileItem => {
    if (currentItem) {
      // Edit existing file
      setItems(items.map(item => (item.id === fileItem.id ? fileItem : item)));
      if (!fileItem.moduleId) {
        setAllItems(
          allItems.map(item => (item.id === fileItem.id ? fileItem : item))
        );
      }
    } else {
      // Add new file
      setItems([...items, fileItem]);
      if (!fileItem.moduleId) {
        setAllItems([...allItems, fileItem]);
      }
    }
    setIsUploadModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleDeleteItem = itemId => {
    setItems(items.filter(item => item.id !== itemId));
    setAllItems(allItems.filter(item => item.id !== itemId));
  };

  const handleEditItem = item => {
    setCurrentItem(item);
    setCurrentModuleId(item.moduleId);
    if (item.type === 'link') {
      setIsLinkModalOpen(true);
    } else if (item.type === 'file') {
      setIsUploadModalOpen(true);
    }
  };

  // Search functionality
  const handleSearch = searchValue => {
    setSearchTerm(searchValue);
  };

  // Module expansion management
  const handleModuleExpansion = (moduleId, isExpanded) => {
    setExpandedModules(prev => ({ ...prev, [moduleId]: isExpanded }));
  };

  // Outline functionality
  const handleOutlineItemClick = (itemId, itemType) => {
    console.log('Outline item clicked:', itemId, itemType);
    // Set active item
    setActiveItemId(itemId);
    setActiveItemType(itemType);
    setIsManuallySelected(true); // Mark as manually selected

    if (itemType === 'module') {
      // Expand the module
      console.log('Expanding module:', itemId);
      setExpandedModules(prev => {
        const newState = { ...prev, [itemId]: true };
        console.log('New expanded modules:', newState);
        return newState;
      });

      // Scroll to module
      const moduleElement = moduleRefs.current[itemId];
      if (moduleElement) {
        moduleElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    } else {
      // For resources, find their parent module and scroll to that
      const resource = items.find(item => item.id === itemId);
      if (resource && resource.moduleId) {
        // Expand the parent module
        setExpandedModules(prev => ({ ...prev, [resource.moduleId]: true }));

        const moduleElement = moduleRefs.current[resource.moduleId];
        if (moduleElement) {
          moduleElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      } else {
        // Top-level resource - find it in allItems and scroll to its position
        const itemIndex = allItems.findIndex(item => item.id === itemId);
        if (itemIndex >= 0) {
          // For now, scroll to the first module or top of content
          // This could be improved to scroll to the exact position of the top-level resource
          if (builderContentRef.current) {
            builderContentRef.current.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
          }
        }
      }
    }
  };

  // Reset manual selection after scrolling is complete
  // useEffect(() => {
  //   if (isManuallySelected) {
  //     const timeout = setTimeout(() => {
  //       setIsManuallySelected(false);
  //     }, 3000); // Reset after 3 seconds to allow scroll detection to work again

  //     return () => clearTimeout(timeout);
  //   }
  // }, [isManuallySelected]);

  // Scroll detection for outline highlighting
  useEffect(() => {
    const handleScroll = () => {
      if (!builderContentRef.current) return;

      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;

      // Find which module is currently most visible
      let activeModule = null;
      let maxVisibility = 0;

      modules.forEach(module => {
        const element = moduleRefs.current[module.id];
        if (element) {
          const rect = element.getBoundingClientRect();
          const elementTop = rect.top + scrollTop;
          const elementBottom = elementTop + rect.height;

          // Calculate how much of the element is visible
          const visibleTop = Math.max(elementTop, scrollTop);
          const visibleBottom = Math.min(
            elementBottom,
            scrollTop + windowHeight
          );
          const visibleHeight = Math.max(0, visibleBottom - visibleTop);
          const visibilityRatio = visibleHeight / rect.height;

          if (visibilityRatio > maxVisibility && visibilityRatio > 0.3) {
            maxVisibility = visibilityRatio;
            activeModule = module.id;
          }
        }
      });

      // Only update active state from scroll if not manually selected
      if (
        !isManuallySelected &&
        activeModule &&
        (activeModule !== activeItemId || activeItemType !== 'module')
      ) {
        setActiveItemId(activeModule);
        setActiveItemType('module');
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Call once to set initial state

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [modules, activeItemId, activeItemType, isManuallySelected]);

  const getFilteredItems = () => {
    if (!searchTerm.trim()) {
      return { items: allItems, expandedModules: new Set() }; // Return all items if no search term
    }

    const searchLower = searchTerm.toLowerCase();
    const filteredItems = [];
    const addedModuleIds = new Set();
    const expandedModules = new Set(); // Track which modules should be expanded

    // Function to check if a module matches the search
    const moduleMatches = module => {
      return (
        module.name?.toLowerCase().includes(searchLower) ||
        module.description?.toLowerCase().includes(searchLower)
      );
    };

    // Function to check if a resource matches the search
    const resourceMatches = resource => {
      return (
        resource.title?.toLowerCase().includes(searchLower) ||
        resource.url?.toLowerCase().includes(searchLower) ||
        resource.fileName?.toLowerCase().includes(searchLower) ||
        resource.description?.toLowerCase().includes(searchLower)
      );
    };

    // First, check all modules
    allItems.forEach(item => {
      if (item.type === 'module') {
        const moduleResources = items.filter(
          resource => resource.moduleId === item.id
        );

        // If module name matches, include it with all its resources
        if (moduleMatches(item)) {
          filteredItems.push(item);
          addedModuleIds.add(item.id);
          // Expand module if it has resources, even if just the module name matched
          if (moduleResources.length > 0) {
            expandedModules.add(item.id);
          }
        }
        // If any resource in the module matches, include the module with all its resources
        else if (moduleResources.some(resourceMatches)) {
          filteredItems.push(item);
          addedModuleIds.add(item.id);
          expandedModules.add(item.id); // Always expand when resources match
        }
      }
    });

    // Then, check top-level resources
    allItems.forEach(item => {
      if (item.type !== 'module' && resourceMatches(item)) {
        filteredItems.push(item);
      }
    });

    // Finally, add resources that match but whose modules haven't been added yet
    items.forEach(resource => {
      if (
        resourceMatches(resource) &&
        resource.moduleId &&
        !addedModuleIds.has(resource.moduleId)
      ) {
        // Find and add the parent module
        const parentModule = allItems.find(
          item => item.type === 'module' && item.id === resource.moduleId
        );
        if (
          parentModule &&
          !filteredItems.some(item => item.id === parentModule.id)
        ) {
          filteredItems.push(parentModule);
          addedModuleIds.add(parentModule.id);
          expandedModules.add(parentModule.id); // Expand parent module
        }
      }
    });

    return { items: filteredItems, expandedModules };
  };

  // Drag and drop functionality
  const moveItem = (dragItem, hoverItem, dropType) => {
    console.log('Moving item:', dragItem, 'to:', hoverItem, 'type:', dropType);

    // Prevent dropping item on itself
    if (dragItem.id === hoverItem.id) return;

    if (dragItem.type === 'module') {
      // Reordering modules in main list
      const dragIndex = allItems.findIndex(item => item.id === dragItem.id);
      const hoverIndex = allItems.findIndex(item => item.id === hoverItem.id);

      if (dragIndex === -1 || hoverIndex === -1) return;

      const newAllItems = [...allItems];
      const draggedItem = newAllItems[dragIndex];
      newAllItems.splice(dragIndex, 1);
      newAllItems.splice(hoverIndex, 0, draggedItem);

      setAllItems(newAllItems);
    } else {
      // Moving/reordering resources
      const sourceModuleId = dragItem.moduleId;
      const targetModuleId = hoverItem.moduleId;

      if (sourceModuleId === targetModuleId) {
        // Reordering within the same module or top-level
        if (sourceModuleId === null) {
          // Reordering top-level items
          const dragIndex = allItems.findIndex(item => item.id === dragItem.id);
          const hoverIndex = allItems.findIndex(
            item => item.id === hoverItem.id
          );

          if (dragIndex !== -1 && hoverIndex !== -1) {
            const newAllItems = [...allItems];
            const [draggedResource] = newAllItems.splice(dragIndex, 1);
            newAllItems.splice(hoverIndex, 0, draggedResource);
            setAllItems(newAllItems);
          }
        } else {
          // Reordering within same module
          const moduleResources = items.filter(
            item => item.moduleId === sourceModuleId
          );
          const dragIndex = moduleResources.findIndex(
            item => item.id === dragItem.id
          );
          const hoverIndex = moduleResources.findIndex(
            item => item.id === hoverItem.id
          );

          if (
            dragIndex !== -1 &&
            hoverIndex !== -1 &&
            dragIndex !== hoverIndex
          ) {
            const reorderedResources = [...moduleResources];
            const [draggedResource] = reorderedResources.splice(dragIndex, 1);
            reorderedResources.splice(hoverIndex, 0, draggedResource);

            // Update items array with reordered resources
            const otherItems = items.filter(
              item => item.moduleId !== sourceModuleId
            );
            const newItems = [...otherItems, ...reorderedResources];
            setItems(newItems);
          }
        }
      } else {
        // Moving between different modules or to/from top-level
        let newItems = [...items];
        let newAllItems = [...allItems];

        if (targetModuleId === null) {
          // Moving to top-level
          const updatedItem = { ...dragItem, moduleId: null };
          newItems = newItems.map(item =>
            item.id === dragItem.id ? updatedItem : item
          );

          // Add to allItems if not already there
          if (!allItems.find(item => item.id === dragItem.id)) {
            const insertIndex = allItems.findIndex(
              item => item.id === hoverItem.id
            );
            newAllItems.splice(
              insertIndex >= 0 ? insertIndex : allItems.length,
              0,
              updatedItem
            );
          }
        } else {
          // Moving to a different module
          const updatedItem = { ...dragItem, moduleId: targetModuleId };
          newItems = newItems.map(item =>
            item.id === dragItem.id ? updatedItem : item
          );

          // Remove from allItems if it was a top-level item
          newAllItems = newAllItems.filter(item => item.id !== dragItem.id);
        }

        setItems(newItems);
        setAllItems(newAllItems);
      }
    }
  };

  const dropToModule = (dragItem, moduleId) => {
    console.log('Dropping item to module:', dragItem, 'moduleId:', moduleId);

    if (dragItem.type === 'module') return; // Don't allow modules to be dropped into other modules

    let newItems = [...items];
    let newAllItems = [...allItems];

    const updatedItem = { ...dragItem, moduleId };
    newItems = newItems.map(item =>
      item.id === dragItem.id ? updatedItem : item
    );

    // Remove from allItems if it was a top-level item
    newAllItems = newAllItems.filter(item => item.id !== dragItem.id);

    setItems(newItems);
    setAllItems(newAllItems);
  };

  const dropToTopLevel = dragItem => {
    console.log('Dropping item to top level:', dragItem);

    let newItems = [...items];
    let newAllItems = [...allItems];

    if (dragItem.type === 'module') {
      // Module is already in allItems, just reorder if needed
      return;
    } else {
      // Resource moving to top-level
      const updatedItem = { ...dragItem, moduleId: null };
      newItems = newItems.map(item =>
        item.id === dragItem.id ? updatedItem : item
      );

      // Add to allItems if not already there
      if (!allItems.find(item => item.id === dragItem.id)) {
        newAllItems.push(updatedItem);
      }
    }

    setItems(newItems);
    setAllItems(newAllItems);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div>
        <Header onAddClick={handleAddClick} onSearch={handleSearch} />

        <div className="course-builder">
          <div className="builder-main" ref={builderContentRef}>
            <div className="builder-content">
              {(() => {
                const { items: filteredItems, expandedModules } =
                  getFilteredItems();

                return filteredItems.length === 0 ? (
                  <EmptyState />
                ) : (
                  <div className="items-list">
                    {filteredItems.map(item => {
                      if (item.type === 'module') {
                        return (
                          <ModuleCard
                            key={item.id}
                            module={item}
                            items={items}
                            onEdit={handleEditModule}
                            onDelete={handleDeleteModule}
                            onAddItem={handleAddItem}
                            onDeleteItem={handleDeleteItem}
                            onEditItem={handleEditItem}
                            forceExpanded={expandedModules[item.id] || false}
                            moduleRef={el => (moduleRefs.current[item.id] = el)}
                            onExpansionChange={handleModuleExpansion}
                            moveItem={moveItem}
                            dropToModule={dropToModule}
                          />
                        );
                      } else {
                        // Top-level link or upload
                        return (
                          <ModuleItem
                            key={item.id}
                            item={item}
                            onDelete={handleDeleteItem}
                            onEdit={handleEditItem}
                            moveItem={moveItem}
                          />
                        );
                      }
                    })}

                    <TopLevelDropZone dropToTopLevel={dropToTopLevel} />
                  </div>
                );
              })()}
            </div>
          </div>{' '}
          {(() => {
            const {
              items: filteredItems,
              expandedModules: searchExpandedModules,
            } = getFilteredItems();
            return (
              filteredItems.length > 0 && (
                <Outline
                  modules={modules}
                  items={items}
                  allItems={filteredItems} // Pass filtered items instead of all items
                  searchExpandedModules={searchExpandedModules} // Pass which modules are expanded due to search
                  activeItemId={activeItemId}
                  activeItemType={activeItemType}
                  onItemClick={handleOutlineItemClick}
                />
              )
            );
          })()}
        </div>

        {/* Module Modal */}
        <ModuleModal
          isOpen={isModuleModalOpen}
          onClose={handleCloseModuleModal}
          onSave={handleSaveModule}
          module={currentModule}
        />

        {/* Link Modal */}
        <LinkModal
          isOpen={isLinkModalOpen}
          onClose={handleCloseLinkModal}
          onSave={handleSaveLink}
          moduleId={currentModuleId}
          item={currentItem}
        />

        {/* Upload Modal */}
        <UploadModal
          isOpen={isUploadModalOpen}
          onClose={handleCloseUploadModal}
          onSave={handleSaveUpload}
          moduleId={currentModuleId}
          item={currentItem}
        />
      </div>
    </DndProvider>
  );
};

export default CourseBuilder;
