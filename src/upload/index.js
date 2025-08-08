import React, { useEffect, useRef, useState } from 'react';
import Dragger from './Dragger';
import uploadUtil from './upload';

const uploadStyle = {
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  background: '#f0f0f0',
  borderRadius: '8px',
  padding: '16px',
  border: '1px dashed #ccc',
  boxSizing: 'border-box',
};

const uploadImageStyle = {
  width: '100px',
  aspectRatio: 1 / 1,
};

function Upload({
  children,
  onChange = () => {},
  files = [],
  fileList = [],
  beforeUpload = () => true,
} = {}) {
  const fileInputRef = useRef(null);
  const uploadUtilRef = useRef(null);
  const [uploadFiles, setUploadFiles] = useState([]);

  if (!uploadUtilRef.current) {
    uploadUtilRef.current = new uploadUtil({
      name: 'file',
      action: 'http://localhost:8080/upload',
      onChange: (file) => {
        console.log('onChange', file);
        // if (file.status === 'success') {
        //   setUploadFiles((uploadFiles) =>
        //     uploadFiles.map((item) => (item.key === file.key ? file : item))
        //   );
        // } else if (file.status === 'uploading') {
        //   setUploadFiles((uploadFiles) =>
        //     uploadFiles.map((item) => (item.key === file.key ? file : item))
        //   );
        // }
        setUploadFiles((uploadFiles) =>
          uploadFiles.map((item) => (item.key === file.key ? file : item))
        );
        onChange(file);
      },
      beforeUpload,
    });
  }

  useEffect(() => {
    if (files.length > 0) {
      // 文件变更后自动上传
      handleUploadFiles(files);
    }
  }, [files]);

  useEffect(() => {
    if (fileList.length > 0) {
      // 处理文件回显
      // 主要是对于已经上传成功后的文件展示
      // fileList: 必须包含 { url, filename }
      // 将 fileList 转成 uploadFiles 格式
      const uploadedFiles = fileList.map((item) => ({
        key: `${item.filename}-${Date.now()}`,
        ...item,
        name: item.filename,
        status: 'success',
        progress: 100,
      }));
      setUploadFiles(uploadedFiles);
    }
  }, [fileList]);

  const handleSelectFile = () => {
    fileInputRef.current.click();
  };

  const createTempUploadFiles = (files) => {
    return [...files].map((file, index) => ({
      key: `${file.name}-${Date.now()}`,
      name: file.name,
      type: file.type,
      size: file.size,
      status: 'uploading',
      progress: 0,
      url: URL.createObjectURL(file),
      filename: file.name,
      originFile: file,
    }));
  };

  const handleUploadFiles = (files) => {
    // 过滤已上传的文件
    const filteredFiles = Array.from(files).filter(beforeUpload);

    // 生成临时文件
    const tempUploadFiles = createTempUploadFiles(filteredFiles);

    setUploadFiles([...uploadFiles, ...tempUploadFiles]);

    uploadUtilRef.current.setFileList(tempUploadFiles);
    uploadUtilRef.current.upload();
  };

  const handleChangeFile = (e) => {
    console.log('handleChangeFile', e.target.files.length);
    debugger;
    if (e.target.files.length === 0) {
      return;
    }

    handleUploadFiles(e.target.files);

    // 清空文件选择, 保证下一次重复选择的文件可以正常上传
    e.target.value = '';
  };

  const handleDelete = async (index, filename) => {
    try {
      await fetch('http://localhost:8080/delete', {
        method: 'POST',
        body: JSON.stringify({ filename }),
      });
      setUploadFiles((uploadFiles) =>
        uploadFiles.filter((_, i) => i !== index)
      );
      console.log('删除成功');
    } catch (error) {
      console.error('删除失败', error);
    }
  };

  const handleLoadImage = (url) => {
    if (url && url.startsWith('blob')) {
      // 释放临时图片 url
      URL.revokeObjectURL(url);
      return;
    }
  };

  const renderResult = () => {
    if (uploadFiles.length === 0) {
      return null;
    }
    return (
      <ul>
        {uploadFiles.map(
          ({ name, url, progress, filename, key, status }, index) => (
            <li key={key} style={uploadImageStyle}>
              <span>{name}</span>
              <img
                onLoad={() => handleLoadImage(url, status)}
                width='100%'
                height='100%'
                src={url}
                alt={name}
              />
              <p>上传进度: {progress}</p>
              {status === 'success' && (
                <button onClick={() => handleDelete(index, filename)}>
                  删除
                </button>
              )}
            </li>
          )
        )}
      </ul>
    );
  };

  return (
    <>
      <div style={uploadStyle} onClick={handleSelectFile}>
        <input
          onChange={handleChangeFile}
          ref={fileInputRef}
          type='file'
          multiple
          accept='image/*'
          style={{ display: 'none' }}
        />
        {children}
      </div>
      {renderResult()}
    </>
  );
}

Upload.Dragger = Dragger;

export default Upload;
