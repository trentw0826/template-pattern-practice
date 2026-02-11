import LineMatcherBase from "./LineMatcherBase";

class LineCount extends LineMatcherBase {
  public static main(): void {
    let lineCount: LineCount;

    if (process.argv.length === 4) {
      lineCount = new LineCount(process.argv[2], process.argv[3]);
    } else if (process.argv.length === 5 && process.argv[2].match("-r")) {
      lineCount = new LineCount(process.argv[3], process.argv[4], true);
    } else {
      this.log_usage();
      return;
    }

    lineCount.run();
  }

  private constructor(
    dirName: string,
    filePattern: string,
    recurse: boolean = false,
  ) {
    super(dirName, filePattern, recurse);
  }

  isCountableLine(line: string): boolean {
    return true;
  }

  static log_usage(): void {
    console.log(
      "USAGE: npx ts-node src/LineCount.ts {-r} <dir> <file-pattern>",
    );
  }
}

LineCount.main();
