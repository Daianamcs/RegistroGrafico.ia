
export interface ShapeFileEntry {
  id: string;
  name: string; // Base name without extension
  extensions: string[]; // e.g., ['shp', 'dbf', 'shx', 'prj']
  folder: string;
  totalSize: number;
  uploadDate: string;
  stats: {
    featureCount: number;
    geometryType: string;
    crs: string;
  };
}

export interface ImageEditState {
  originalImage: string | null;
  editedImage: string | null;
  isProcessing: boolean;
  error: string | null;
}
