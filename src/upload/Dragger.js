import React, { useState } from 'react';
import Upload from '.';
import './dragger.css';

function Dragger({ children, ...restProps }) {
  const [fileList, setFileList] = useState([]);
  const [status, setStatus] = useState('pending');

  // 拖拽文件进入区域
  function handleDragEnter(e) {
    e.preventDefault();
    e.stopPropagation();
    setStatus('enter');
  }
  // 拖拽文件离开区域
  function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    setStatus('leave');
  }
  // 拖拽文件悬停区域
  function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    setStatus('enter');
  }

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const transfer = e.dataTransfer;
    if (transfer?.files?.length) {
      setFileList([...transfer.files]);
    }
    setStatus('drop');
  };

  let className = 'dragger';
  if (status !== 'pending') {
    className += ` dragger-${status}`;
  }

  return (
    <Upload files={fileList} {...restProps}>
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={className}
      >
        {children}
      </div>
    </Upload>
  );
}

export default Dragger;
