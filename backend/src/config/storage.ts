import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

// Storage abstraction - local by default, S3 compatible in future
export type StorageProvider = "local" | "s3";

export interface FileUploadResult {
  success: boolean;
  url: string;
  key: string;
  originalName: string;
  size: number;
}

export class LocalStorage {
  private baseDir: string;

  constructor(baseDir: string) {
    this.baseDir = baseDir;
    // Ensure directory exists
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  async upload(filePath: string, buffer: Buffer, options?: { folder?: string }): Promise<FileUploadResult> {
    const folder = options?.folder ? `${this.baseDir}/${folder}` : this.baseDir;
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    const ext = path.extname(filePath);
    const fileName = `${uuidv4()}${ext}`;
    const fullPath = path.join(folder, fileName);

    fs.writeFileSync(fullPath, buffer);

    return {
      success: true,
      url: `/storage${path.relative(this.baseDir, fullPath).replace(/\\/g, "/")}`,
      key: fileName,
      originalName: filePath,
      size: buffer.length,
    };
  }

  async delete(key: string): Promise<boolean> {
    const filePath = path.join(this.baseDir, key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }

  async getUrl(key: string): Promise<string | null> {
    const filePath = path.join(this.baseDir, key);
    if (fs.existsSync(filePath)) {
      return `/storage${path.relative(this.baseDir, filePath).replace(/\\/g, "/")}`;
    }
    return null;
  }
}

export const storageProvider = {
  local: new LocalStorage("./uploads"),
  s3: null as any | LocalStorage,
};
