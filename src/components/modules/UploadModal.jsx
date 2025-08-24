import { useState, useEffect } from 'react';

const UploadModal = ({ isOpen, onClose, onSave, moduleId, item }) => {
  const [fileTitle, setFileTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  // Populate form when editing existing item
  useEffect(() => {
    if (item && isOpen) {
      setFileTitle(item.title || '');
      // Note: We can't restore the actual file, so we'll just keep the metadata
      setSelectedFile(null);
    } else if (isOpen) {
      setFileTitle('');
      setSelectedFile(null);
    }
  }, [item, isOpen]);

  const handleFileChange = e => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = e => {
    e.preventDefault();

    // When editing, we might not have a new file selected
    const fileData = {
      id: item ? item.id : Date.now().toString(),
      moduleId: item ? item.moduleId : moduleId,
      type: 'file',
      title: fileTitle.trim(),
      fileName: selectedFile ? selectedFile.name : item ? item.fileName : '',
      fileSize: selectedFile ? selectedFile.size : item ? item.fileSize : 0,
      fileType: selectedFile ? selectedFile.type : item ? item.fileType : '',
    };

    onSave(fileData);

    if (!item) {
      setFileTitle('');
      setSelectedFile(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{item ? 'Edit file' : 'Upload file'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="file-title">File title</label>
              <input
                id="file-title"
                type="text"
                value={fileTitle}
                onChange={e => setFileTitle(e.target.value)}
                placeholder="File title"
                className="form-input"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="file-upload">Select file</label>
              <input
                id="file-upload"
                type="file"
                onChange={handleFileChange}
                className="file-input"
              />
              {selectedFile && (
                <div className="selected-file">
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">
                    ({Math.round(selectedFile.size / 1024)} KB)
                  </span>
                </div>
              )}
              {item && !selectedFile && (
                <div className="current-file">
                  <span className="current-file-label">Current file: </span>
                  <span className="file-name">{item.fileName}</span>
                  <span className="file-size">
                    ({Math.round(item.fileSize / 1024)} KB)
                  </span>
                  <p className="file-note">Select a new file to replace it</p>
                </div>
              )}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-create"
              disabled={!fileTitle.trim() || (!item && !selectedFile)}
            >
              {item ? 'Save changes' : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
