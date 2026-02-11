import LineMatcherBase from "./LineMatcherBase";

class FileSearch extends LineMatcherBase {
  private lineRegExp: RegExp;

  public static main(): void {
    let fileSearch: FileSearch;

    if (process.argv.length === 5) {
      fileSearch = new FileSearch(
        process.argv[2],
        process.argv[3],
        process.argv[4],
      );
    } else if (process.argv.length === 6 && process.argv[2].match("-r")) {
      fileSearch = new FileSearch(
        process.argv[3],
        process.argv[4],
        process.argv[5],
        true,
      );
    } else {
      this.log_usage();
      return;
    }

    fileSearch.run();
  }

  private constructor(
    dirName: string,
    filePattern: string,
    linePattern: string,
    recurse: boolean = false,
  ) {
    super(dirName, filePattern, recurse);
    this.lineRegExp = new RegExp(linePattern);
  }

  isCountableLine(line: string): boolean {
    return this.lineRegExp.test(line);
  }

  static log_usage(): void {
    console.log(
      "USAGE: npx ts-node src/FileSearch.ts {-r} <dir> <file-pattern> <search-pattern>",
    );
  }
}

FileSearch.main();
