class uploadUtil {
  constructor({ action, name, onChange }) {
    this.fileList = [];
    this.action = action;
    this.name = name;
    this.onChange = onChange;
  }

  setFileList(fileList) {
    this.fileList = fileList;
  }

  handleChange(file, status, res = {}) {
    this.onChange({ ...file, status, ...res });
  }

  upload() {
    console.log('upload', this.fileList, typeof this.fileList);
    for (const file of this.fileList) {
      const { originFile, ...restFile } = file;
      this.uploadFile(originFile, (progress) => {
        console.log('progress', progress);
        this.handleChange(restFile, 'uploading', { progress });
      })
        .then((res) => {
          this.handleChange(restFile, 'success', { ...res, progress: 100 });
        })
        .catch((error) => {
          this.handleChange(restFile, 'error', error);
        });
    }
  }

  uploadFile(file, onProgressChange) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('filename', file.name);
      formData.append(this.name, file);
      xhr.open('POST', this.action, true);
      xhr.responseType = 'json';
      xhr.onreadystatechange = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
          const { url, filename } = xhr.response;
          console.log('上传成功', file.name, url);
          resolve({ status: 'success', url, filename });
        }
      };
      xhr.onprogress = (e) => {
        if (e.lengthComputable) {
          const progress = Math.trunc((e.loaded / e.total) * 100);
          console.log('上传进度', file.name, e.loaded, e.total, progress);
          onProgressChange(progress);
        }
      };
      xhr.onerror = function (e) {
        console.log('上传失败', file.name, e);
        reject({ status: 'error' });
      };

      xhr.ontimeout = function (e) {
        console.log('上传超时', file.name, e);
        reject({ status: 'timeout' });
      };

      xhr.send(formData);
    });
  }
}

export default uploadUtil;
