// Re-apply the ovpath fix to dshmarket after a market self-update.
// Bug: the update route strips the `#path:` fragment from github specs,
// turning a subpath plugin update (e.g. @openviking/dsh-memory-plugin) into
// a root-package install — the "OpenViking / 已安装，未生效" entry reappears.
// Fix: keep the full spec for git targets in /dsh-market/update.
// Run: node fix-market-ovpath.cjs   (then restart DSH Desktop)
const fs = require("node:fs");

const file = "D:/dsh-home/profiles/desktop/node_modules/dshmarket/lib/routes.js";
const text = fs.readFileSync(file, "utf8");

const oldLine = "const target = isGit ? spec.replace(/#.*$/, '') : `${name}@${tag}`;";
const newLine = "// LOCAL PATCH (ovpath): keep the full spec for git targets — the\n"
	+ "                        // `#path:/...` fragment selects the subdirectory install, and\n"
	+ "                        // stripping it turns a subpath plugin update into a root-package\n"
	+ "                        // install (\"OpenViking\" reappearing in the profile manifest).\n"
	+ "                        const target = isGit ? spec : `${name}@${tag}`;";

if (text.includes("LOCAL PATCH (ovpath)")) {
	console.log("patch already applied, nothing to do");
	process.exit(0);
}
const count = text.split(oldLine).length - 1;
if (count !== 1) {
	console.log("ABORT: target line not found or ambiguous (" + count + " occurrences) — market code may have changed");
	process.exit(1);
}
fs.writeFileSync(file, text.replace(oldLine, newLine));
console.log("patched OK — restart DSH Desktop to load it");
