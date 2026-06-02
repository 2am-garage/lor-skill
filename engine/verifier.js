// verifier.js — path-safe filesystem checks for the LoR skill.
// Exposes small helpers an agent can call via `node -e` to batch-verify
// existence / type / content claims without leaving the working tree.
const fs = require('fs');
const path = require('path');

function resolveSafe(targetPath, root) {
    const rootAbs = path.resolve(root || process.cwd());
    const fullAbs = path.resolve(rootAbs, targetPath);
    const rel = path.relative(rootAbs, fullAbs);
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
        throw new Error('Security Violation: path escapes root');
    }
    return fullAbs;
}

function exists(targetPath, root) {
    const full = resolveSafe(targetPath, root);
    return fs.existsSync(full);
}

function isFile(targetPath, root) {
    const full = resolveSafe(targetPath, root);
    return fs.existsSync(full) && fs.statSync(full).isFile();
}

function isDir(targetPath, root) {
    const full = resolveSafe(targetPath, root);
    return fs.existsSync(full) && fs.statSync(full).isDirectory();
}

function matches(targetPath, regexString, root) {
    const full = resolveSafe(targetPath, root);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return false;
    const content = fs.readFileSync(full, 'utf8');
    const re = new RegExp(regexString);
    return re.test(content);
}

module.exports = { exists, isFile, isDir, matches, resolveSafe };
