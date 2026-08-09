---
title: "linux指令"
date: "2026-06-30T02:54:45Z"
tags:
  - Linux
  - Shell
---

删文件夹：
  rm -r 递归删除 -f 强制

查找类：
  | grep 把上一个命令输出的结果过滤
  find <目录> -name
<文件名>

看文件：
  less——可以翻页版本的cat
  
创建文件并写入：
  cat << EOF > <文档路径>
  <要写的东西>
 
EOF

chmod——change mode（改权限）：
  <目录/文件> <文件创建者> <所在用户组> <其他人>
  [d(dir)]
[r(read)w(write)x(execute)] [r-x] [r--]
  写法2：
  (r,w,x,-) = (4,2,1,0)
  例如chmod 755 hello.sh ——
大家都能x，只有我能w
  
储存大小：
  ...
  du -s（总结）h（给人看的） 文件夹名
  ls -lh <文件名>