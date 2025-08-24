import { useState, useEffect } from 'react';

const Outline = ({
  modules,
  items,
  allItems,
  searchExpandedModules = new Set(),
  activeItemId,
  activeItemType,
  onItemClick,
}) => {
  console.log(
    'Outline render - activeItemId:',
    activeItemId,
    'activeItemType:',
    activeItemType
  );

  return (
    <div className="outline">
      <div className="outline-list">
        {allItems.map((item, index) => {
          if (item.type === 'module') {
            // Get all resources that belong to this module
            const moduleResources = items.filter(
              resource => resource.moduleId === item.id
            );
            const moduleIndex = modules.findIndex(m => m.id === item.id) + 1;

            return (
              <div key={item.id}>
                {/* Module item */}
                <div
                  className={`outline-item outline-module ${
                    activeItemId === item.id && activeItemType === 'module'
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => onItemClick(item.id, 'module')}
                >
                  <span className="outline-item-name">
                    Module {moduleIndex}: {item.name}
                  </span>
                </div>

                {/* Resources inside this module - only show if module is expanded due to search */}
                {searchExpandedModules.has(item.id) &&
                  moduleResources.map(resource => (
                    <div
                      key={resource.id}
                      className={`outline-item outline-resource ${
                        activeItemId === resource.id &&
                        activeItemType === 'resource'
                          ? 'active'
                          : ''
                      }`}
                      onClick={() => onItemClick(resource.id, 'resource')}
                    >
                      <span className="outline-item-name">
                        {resource.type === 'link' ? '🔗' : '📄'}{' '}
                        {resource.title}
                      </span>
                    </div>
                  ))}
              </div>
            );
          } else {
            // Top-level resource (link or file)
            return (
              <div
                key={item.id}
                className={`outline-item ${
                  activeItemId === item.id && activeItemType === 'resource'
                    ? 'active'
                    : ''
                }`}
                onClick={() => onItemClick(item.id, 'resource')}
              >
                <span className="outline-item-name">
                  {item.type === 'link' ? '🔗' : '📄'} {item.title}
                </span>
              </div>
            );
          }
        })}
      </div>
    </div>
  );
};

export default Outline;
