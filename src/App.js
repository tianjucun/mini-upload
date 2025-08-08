import Upload from './upload';
import React, { useEffect, useState } from 'react';

import { testJPGBase64 } from './test.jpg';

function base64ToFile(base64String, filename) {
  // 分离 Base64 数据和 MIME 类型
  const arr = base64String.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);

  // 提取 MIME 类型（如 'image/png'）
  const mime = mimeMatch ? mimeMatch[1] : '';

  // 解码 Base64 字符串为二进制数据
  const bstr = atob(arr[1]);
  let n = bstr.length;

  // 将二进制数据转换为 Uint8Array
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  // 从 Uint8Array 创建 Blob，再转换为 File 对象
  return new File([u8arr], filename, { type: mime });
}
/**
 * 将 JPG 图片（File/Blob/URL）转换为 PNG 格式的 File 对象
 * @param {File|Blob|string} imageSource - 输入源：File/Blob 对象 或 图片URL（如 blob://、data:// 或 http://）
 * @param {string} filename - 输出的 PNG 文件名（默认 'converted.png'）
 * @returns {Promise<File>} 转换后的 PNG File 对象
 */
function convertJpgToPng(imageSource, filename = 'converted.png') {
  return new Promise((resolve, reject) => {
    const img = new Image();

    // 处理跨域图片（如果图片来自外部域名）
    img.crossOrigin = 'anonymous';

    // 加载图片源
    if (imageSource instanceof File || imageSource instanceof Blob) {
      // 如果是 File/Blob，先转为 URL
      img.src = URL.createObjectURL(imageSource);
    } else {
      // 直接使用 URL（如 Base64、远程URL）
      img.src = imageSource;
    }

    img.onload = () => {
      // 释放临时 URL（如果是 File/Blob 转换的）
      if (imageSource instanceof File || imageSource instanceof Blob) {
        URL.revokeObjectURL(img.src);
      }

      // 创建 Canvas 并绘制图片
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // 设置 Canvas 尺寸与图片一致
      canvas.width = img.width;
      canvas.height = img.height;

      // 绘制图片（JPG 内容被绘制到 Canvas）
      ctx.drawImage(img, 0, 0);

      // 将 Canvas 内容导出为 PNG 格式的 Blob
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('转换 PNG 失败'));
            return;
          }
          // 将 Blob 转为 File 对象（PNG 格式）
          const pngFile = new File([blob], filename, { type: 'image/png' });
          console.log('pngFile', pngFile);
          resolve(pngFile);
        },
        'image/png' // 指定导出格式为 PNG
      );
    };

    img.onerror = (error) => {
      reject(new Error('图片加载失败：' + error.message));
    };
  });
}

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
      console.error(
        `${file.name} 上传失败, 只能上传png格式, 自动转换为png格式进行上传`
      );
      // return new Promise((resolve) => {
      //   resolve(base64ToFile(testJPGBase64, file.name));
      // });
      // 测试 Promise
      return convertJpgToPng(file, file.name);
      // return Promise.reject();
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
