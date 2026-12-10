import fs from "fs";
import path from "path";
import { randomUUID } from "node:crypto";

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
    this.baseDir = path.resolve(baseDir);
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  async upload(filePath: string, buffer: Buffer, options?: { folder?: string }): Promise<FileUploadResult> {
    const folderPath = this.resolvePath(options?.folder ?? "");
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    const ext = path.extname(filePath);
    const fileName = `${randomUUID()}${ext}`;
    const fullPath = path.join(folderPath, fileName);

    fs.writeFileSync(fullPath, buffer);
    const key = path.relative(this.baseDir, fullPath);

    return {
      success: true,
      url: `/storage${path.relative(this.baseDir, fullPath).replace(/\\/g, "/")}`,
      key,
      originalName: filePath,
      size: buffer.length,
    };
  }

  async delete(key: string): Promise<boolean> {
    const filePath = this.resolvePath(key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }

  async getUrl(key: string): Promise<string | null> {
    const filePath = this.resolvePath(key);
    if (fs.existsSync(filePath)) {
      return `/storage${path.relative(this.baseDir, filePath).replace(/\\/g, "/")}`;
    }
    return null;
  }

  private resolvePath(key: string): string {
    const resolved = path.resolve(this.baseDir, key);
    const relative = path.relative(this.baseDir, resolved);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      throw new Error("Storage path must remain within the configured directory");
    }
    return resolved;
  }
}

export const storageProvider = {
  local: new LocalStorage("./uploads"),
  s3: null as LocalStorage | null,
};
