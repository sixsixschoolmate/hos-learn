import type { DropdownOption } from 'naive-ui'
import type { FileNode, FileType } from './typing'

const EXT_ICON_DICT = {
  '🖼️': ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp', '.heic', '.ico', '.tiff'],
  '🗜️': ['.zip', '.tar', '.gz', '.bz2', '.rar', '.7z', '.xz', '.tgz', '.tar.gz'],
  '🎵': ['.mp3', '.wav', '.flac', '.aac', '.ogg', '.m4a'],
  '🎬': ['.mp4', '.avi', '.mkv', '.mov', '.webm', '.flv'],
  '⚙️': ['.exe', '.bin', '.dll', '.msi', '.deb', '.rpm', '.apk'],
  '💻': ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.c', '.cpp', '.cc', '.h', '.hpp', '.go', '.rs', '.swift', '.kt', '.kts', '.scala'],
  '📚': ['.pdf', '.epub', '.mobi'],
  '📝': ['.doc', '.docx', '.odt'],
  '📊': ['.xls', '.xlsx', '.xlsm', '.ods', '.csv', '.tsv'],
  '📈': ['.ppt', '.pptx', '.odp'],
  '🧾': ['.json', '.yaml', '.yml', '.toml', '.ini', '.env', '.properties', '.lock'],
  '🎨': ['.css', '.scss', '.sass', '.less', '.styl'],
  '🌐': ['.html', '.htm', '.xhtml'],
  '🔒': ['.key', '.pem', '.crt', '.cert', '.pfx'],
  '🐚': ['.sh', '.bash', '.zsh', 'dockerfile', 'makefile'],
  '📦': ['package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'],
  '🧵': ['.ttf', '.otf', '.woff', '.woff2'],
  '🗃️': ['.sql', '.db', '.sqlite', '.sqlite3', '.bak'],
  '🔧': ['.gradle', '.groovy', '.bat', '.ps1'],
  '🧩': ['.lock'], // generic lock files
}

const endsWithAny = (name: string, suffixes: string[]) => {
  return suffixes.some(suffix => name.toLowerCase().endsWith(suffix))
}

export const getNodeIconEmoji = (fnode: FileNode) => {
  if (fnode.ftype === 'S_IFDIR') return '📁'
  const lowerName = fnode.name.toLowerCase()
  for (const [emoji, extensions] of Object.entries(EXT_ICON_DICT)) {
    if (endsWithAny(lowerName, extensions)) return emoji
  }
  return '📄'
}

export const NODE_DROPDOWN_OPTIONS: Record<FileType, DropdownOption[]> = {
  S_IFREG: [{ label: '📥 下载此文件', key: 'DOWNLOAD_FILE' }],
  S_IFDIR: [],
  S_IFLNK: [],
  S_IFCHR: [],
  S_IFBLK: [],
  S_IFIFO: [],
  S_IFSOCK: [],
}
