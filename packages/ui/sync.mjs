// Keep standalone builds deterministic. Only these two files are distributed.
import { mkdir, copyFile, readFile } from "node:fs/promises";
for (const repo of ["3kkk-subs", "copy.3kkk.cn"]) {
  const folder = new URL(
    "../../../" + repo + "/src/shared-ui/",
    import.meta.url,
  );
  for (const file of ["index.tsx", "theme.css"]) {
    const source = new URL("core/" + file, import.meta.url),
      target = new URL(file, folder);
    if (process.argv.includes("--check")) {
      if (!(await readFile(source)).equals(await readFile(target)))
        throw Error(repo + ": outdated " + file);
    } else {
      await mkdir(folder, { recursive: true });
      await copyFile(source, target);
    }
  }
}
