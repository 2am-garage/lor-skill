// reporter.js — format a checkpoint summary for the LoR skill.
// Input: { checkpoints: [{ name, passed, detail? }] }
// Output: { ok, passed, failed, failures }
function report(results) {
    const checkpoints = (results && Array.isArray(results.checkpoints)) ? results.checkpoints : [];
    const failures = checkpoints.filter(c => !c.passed);
    const passedCount = checkpoints.length - failures.length;
    const failedCount = failures.length;
    const ok = failedCount === 0 && checkpoints.length > 0;

    const header = ok
        ? `LoR Verification: PASS (${passedCount}/${checkpoints.length})`
        : `LoR Verification: FAIL (${passedCount}/${checkpoints.length} passed, ${failedCount} failed)`;
    console.log(header);

    for (const c of checkpoints) {
        const status = c.passed ? 'PASS' : 'FAIL';
        console.log(`  [${status}] ${c.name}`);
    }

    if (!ok && failures.length > 0) {
        console.log('');
        console.log('Failing checkpoints:');
        for (const f of failures) {
            const detail = f.detail ? ` — ${f.detail}` : '';
            console.log(`  - ${f.name}${detail}`);
        }
    }

    return { ok, passed: passedCount, failed: failedCount, failures };
}

module.exports = { report };
