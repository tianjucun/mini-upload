let koaStatic = require('koa-static');
let path = require('path');
let koaBody = require('koa-body').default;
let fs = require('fs');
let Koa = require('koa');
let app = new Koa();
app.use(async (ctx, next) => {
  ctx.set('Access-Control-Allow-Origin', '*');
  // ctx.set('Access-Control-Allow-Headers', 'Content-Type, Accept');
  ctx.set('Access-Control-Allow-Headers', '*');
  ctx.set('Access-Control-Allow-Methods', 'PUT, POST, GET, DELETE, OPTIONS');
  if (ctx.method == 'OPTIONS') {
    ctx.body = 200;
  } else {
    await next();
  }
});
app.use(
  koaBody({
    formidable: { uploadDir: path.resolve(__dirname, './uploads') },
    multipart: true,
  })
);

app.use(koaStatic(path.resolve(__dirname, './uploads')));
app.use(async (ctx, next) => {
  if (ctx.url === '/upload') {
    let { filepath, originalFilename } = ctx.request.files.file;
    let filename = path.basename(filepath) + path.extname(originalFilename);
    fs.renameSync(filepath, path.join(path.dirname(filepath), filename));
    ctx.body = { url: 'http://localhost:8080/' + filename, filename };
  } else if (ctx.url === '/delete') {
    let { filename } = JSON.parse(ctx.request.body);
    fs.unlinkSync(path.join(path.resolve(__dirname, './uploads'), filename));
    ctx.body = { message: '删除成功' };
  } else if (ctx.url === '/list') {
    // 读取到对应的文件名以及修改时间
    // 按照修改时间从旧到新排序
    // 优化代码, 合并statSync 和 readdirSync

    const getMTime = (filename) => {
      return fs.statSync(
        path.join(path.resolve(__dirname, './uploads'), filename)
      ).mtime;
    };

    const list = fs.readdirSync(path.resolve(__dirname, './uploads'));
    list.sort((a, b) => {
      return getMTime(a) - getMTime(b);
    });
    ctx.body = {
      list: list.map((item) => ({
        url: 'http://localhost:8080/' + item,
        filename: item,
        mtime: fs.statSync(
          path.join(path.resolve(__dirname, './uploads'), item)
        ).mtime,
      })),
    };
  } else {
    await next();
  }
});

app.listen(8080, () => {
  console.log('服务器成功在8080端口上启动!');
});
