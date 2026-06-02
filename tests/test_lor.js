// Real tests for the LoR helper modules. Run with: node tests/test_lor.js
const path = require('path');
const { exists, isFile, isDir, matches } = require('../engine/verifier');
const { report } = require('../engine/reporter');

const repoRoot = path.resolve(__dirname, '..');
let testsRun = 0;

function assert(cond, msg) {
    testsRun++;
    if (!cond) {
        console.error(`FAIL: ${msg}`);
        process.exit(1);
    }
}

try {
    // verifier.exists — present
    assert(exists('tests/test_lor.js', repoRoot) === true,
        'exists() should return true for tests/test_lor.js');

    // verifier.exists — missing
    assert(exists('definitely/not/a/real/path_xyz.js', repoRoot) === false,
        'exists() should return false for a missing path');

    // isFile vs isDir
    assert(isDir('engine', repoRoot) === true, 'isDir(engine) should be true');
    assert(isFile('engine', repoRoot) === false, 'isFile(engine) should be false');
    assert(isFile('engine/index.js', repoRoot) === true,
        'isFile(engine/index.js) should be true');
    assert(isDir('engine/index.js', repoRoot) === false,
        'isDir(engine/index.js) should be false');

    // matches — known substring inside engine/verifier.js
    assert(matches('engine/verifier.js', 'module\\.exports', repoRoot) === true,
        "matches() should find 'module.exports' in engine/verifier.js");
    assert(matches('engine/verifier.js', 'this_string_is_not_in_the_file_xyz', repoRoot) === false,
        'matches() should return false for an absent regex');

    // path traversal must throw
    let threw = false;
    try {
        exists('../../../etc/passwd', process.cwd());
    } catch (e) {
        threw = /Security Violation/.test(e.message);
    }
    assert(threw, 'verifier should throw Security Violation when path escapes root');

    // reporter — all pass
    const okResult = report({
        checkpoints: [
            { name: 'cp1', passed: true },
            { name: 'cp2', passed: true }
        ]
    });
    assert(okResult.ok === true, 'reporter.report all-pass should set ok=true');
    assert(okResult.failed === 0, 'reporter.report all-pass should have failed=0');
    assert(okResult.passed === 2, 'reporter.report all-pass should have passed=2');
    assert(Array.isArray(okResult.failures) && okResult.failures.length === 0,
        'reporter.report all-pass should have empty failures');

    // reporter — mixed
    const mixedResult = report({
        checkpoints: [
            { name: 'cp1', passed: true },
            { name: 'cp2', passed: false, detail: 'expected X got Y' },
            { name: 'cp3', passed: false, detail: 'missing file' }
        ]
    });
    assert(mixedResult.ok === false, 'reporter.report mixed should set ok=false');
    assert(mixedResult.passed === 1, 'reporter.report mixed should have passed=1');
    assert(mixedResult.failed === 2, 'reporter.report mixed should have failed=2');
    assert(mixedResult.failures.length === 2,
        'reporter.report mixed should list two failures');
    assert(mixedResult.failures[0].name === 'cp2',
        'reporter.report should preserve failure name');
    assert(mixedResult.failures[0].detail === 'expected X got Y',
        'reporter.report should preserve failure detail');

    console.log('');
    console.log(`✅ all tests passed (${testsRun} assertions)`);
} catch (e) {
    console.error('UNEXPECTED ERROR:', e && e.stack ? e.stack : e);
    process.exit(1);
}
