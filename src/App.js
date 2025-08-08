import Upload from './upload';
import React, { useEffect, useState } from 'react';

function App() {
  const [imageList, setImageList] = useState([]);
  const handleChange = (fileList) => {
    console.log('handleChange', fileList);
  };

  useEffect(() => {
    fetch('http://localhost:8080/list')
      .then((res) => res.json())
      .then((data) => {
        setImageList(data.list);
        console.log('list', data.list);
      });
  }, []);

  const beforeUpload = (file) => {
    if (!file.type.includes('png')) {
      alert(`${file.name} 上传失败, 只能上传png格式`);
      return false;
    }
    return true;
  };

  return (
    <>
      <Upload.Dragger
        onChange={handleChange}
        fileList={imageList}
        beforeUpload={beforeUpload}
      >
        <h1>上传图片</h1>
      </Upload.Dragger>
    </>
  );
}

export default App;
