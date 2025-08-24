import { useState, useRef, useEffect } from 'react';
import SearchIcon from '../../assets/SearchOutlined.svg';
import AddIcon from '../../assets/AddOutlined.svg';
import DropDownIcon from '../../assets/CaretUpFilled.svg';
import DropDownUpIcon from '../../assets/CaretDownFilled.svg';
import LinkIcon from '../../assets/LinkOutlined.svg';
import UploadIcon from '../../assets/UploadOutlined.svg';
import ModuleIcon from '../../assets/SinglePointRubric.svg';

const Header = ({ onAddClick, onSearch }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = event => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownRef]);

  const handleAddClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleCreateModule = () => {
    onAddClick('module');
    setIsDropdownOpen(false);
  };

  const handleAddLink = () => {
    onAddClick('link');
    setIsDropdownOpen(false);
  };

  const handleUpload = () => {
    onAddClick('upload');
    setIsDropdownOpen(false);
  };

  const handleSearchChange = e => {
    if (onSearch) {
      onSearch(e.target.value);
    }
  };

  return (
    <div className="header">
      <h1 className="header-title">Course builder</h1>
      <div className="header-right">
        <div className="search-container">
          <img src={SearchIcon} alt="Search" className="search-icon" />
          <input
            type="text"
            placeholder="Search..."
            className="search-input"
            onChange={handleSearchChange}
          />
        </div>
        <div className="dropdown-container" ref={dropdownRef}>
          <button className="add-button" onClick={handleAddClick}>
            <img src={AddIcon} alt="Add" className="add-icon" />
            Add
            <img
              src={isDropdownOpen ? DropDownIcon : DropDownUpIcon}
              alt="Dropdown-arrow"
              className="dropdown-arrow"
            />
          </button>
          {isDropdownOpen && (
            <div className="dropdown-menu">
              <button className="dropdown-item" onClick={handleCreateModule}>
                <span className="item-icon">
                  <img src={ModuleIcon} alt="module" className="item-icon" />
                </span>
                Create module
              </button>
              <button className="dropdown-item" onClick={handleAddLink}>
                <span className="item-icon">
                  <img src={LinkIcon} alt="module" className="item-icon" />
                </span>
                Add a link
              </button>
              <button className="dropdown-item" onClick={handleUpload}>
                <span className="item-icon">
                  <img src={UploadIcon} alt="module" className="item-icon" />
                </span>
                Upload
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
