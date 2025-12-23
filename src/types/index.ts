export interface Bookmark {
  id: string;
  url: string;
  memo: string;
  ogpImage: string | null;
  color: string;
  folderId: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface Folder {
  id: string;
  name: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  customColors: string[];
}

export const DEFAULT_COLORS = [
  'rgb(191, 17, 35)',   // Red
  'rgb(255, 207, 13)',  // Yellow
  'rgb(0, 173, 29)',    // Green
  'rgb(14, 217, 7)',    // Yellow-Green
  'rgb(24, 74, 214)',   // Blue
  'rgb(0, 226, 230)',   // Cyan
  'rgb(146, 104, 176)', // Purple
  'rgb(122, 101, 76)',  // Brown
];
