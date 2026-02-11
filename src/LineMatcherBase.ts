import * as fs from "fs";
import * as path from "path";

abstract class LineMatcherBase {
  private static defaultPattern = "^.*$";

  dirName: string;
  fileRegExp: RegExp;
  recurse: boolean;
  totalMatches: number;

  static log_usage(): void {
    throw new Error("Method not implemented! Use derived class");
  }

  constructor(dirName: string, filePattern: string, recurse: boolean = false) {
    this.dirName = dirName;
    this.fileRegExp = new RegExp(filePattern);
    this.recurse = recurse;
    this.totalMatches = 0;
  }

  abstract isCountableLine(line: string): boolean;

  async run() {
    await this.searchDirectory(this.dirName);
    this.log_matches();
  }

  async searchDirectory(filePath: string) {
    if (!this.isDirectory(filePath)) {
      this.nonDirectory(filePath);
      return;
    }

    if (!this.isReadable(filePath)) {
      this.unreadableDirectory(filePath);
      return;
    }

    const files = fs.readdirSync(filePath);

    for (let file of files) {
      const fullPath = path.join(filePath, file);
      if (this.isFile(fullPath)) {
        if (this.isReadable(fullPath)) {
          await this.countValidLinesInFile(fullPath);
        } else {
          this.unreadableFile(fullPath);
        }
      }
    }

    if (this.recurse) {
      for (let file of files) {
        const fullPath = path.join(filePath, file);
        if (this.isDirectory(fullPath)) {
          await this.searchDirectory(fullPath);
        }
      }
    }
  }

  async countValidLinesInFile(filePath: string) {
    if (!this.fileRegExp.test(filePath)) {
      return;
    }

    let currentMatchCount = 0;

    try {
      const fileContent: string = await fs.promises.readFile(filePath, "utf-8");
      const lines: string[] = fileContent.split(/\r?\n/);

      lines.forEach((line) => {
        if (this.isCountableLine(line)) {
          if (++currentMatchCount == 1) {
            console.log();
            console.log(`FILE: ${filePath}`);
          }

          console.log(line);
          this.totalMatches++;
        }
      });
    } catch (error) {
      this.unreadableFile(filePath);
    } finally {
      if (currentMatchCount > 0) {
        console.log(`MATCHES: ${currentMatchCount}`);
      }
    }
  }

  isDirectory(path: string): boolean {
    try {
      return fs.statSync(path).isDirectory();
    } catch (error) {
      return false;
    }
  }

  isFile(path: string): boolean {
    try {
      return fs.statSync(path).isFile();
    } catch (error) {
      return false;
    }
  }

  isReadable(path: string): boolean {
    try {
      fs.accessSync(path, fs.constants.R_OK);
      return true;
    } catch (error) {
      return false;
    }
  }

  private nonDirectory(dirName: string): void {
    console.log(`${dirName} is not a directory`);
  }

  private unreadableDirectory(dirName: string): void {
    console.log(`Directory ${dirName} is unreadable`);
  }

  private unreadableFile(fileName: string): void {
    console.log(`File ${fileName} is unreadable`);
  }

  private log_matches(): void {
    console.log(`TOTAL MATCHES: ${this.totalMatches}`);
  }
}

export default LineMatcherBase;
