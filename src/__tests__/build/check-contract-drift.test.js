const { spawnSync, execFileSync } = require('node:child_process');
const {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');

it('names a changed schema even when the path referring to it is unchanged', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'contract-drift-'));
  const scripts = resolve(__dirname, '../../../scripts');
  try {
    // The checker reads the vendored spec relative to its own location.
    mkdirSync(join(cwd, 'scripts'));
    mkdirSync(join(cwd, 'src/types'), { recursive: true });
    const check = 'scripts/check-contract-drift.mjs';
    copyFileSync(join(scripts, 'check-contract-drift.mjs'), join(cwd, check));
    const schema = { $ref: '#/components/schemas/Forum' };
    const response = { content: { 'application/json': { schema } } };
    const spec = (nullable) => ({
      info: { version: '1' },
      paths: { '/forums': { get: { responses: { 200: response } } } },
      components: {
        schemas: {
          Forum: { properties: { lastTopic: { type: 'string', nullable } } }
        }
      }
    });
    writeFileSync(
      join(cwd, 'src/types/openapi.json'),
      JSON.stringify(spec(false))
    );
    writeFileSync(join(cwd, 'upstream.json'), JSON.stringify(spec(true)));

    const result = spawnSync(
      process.execPath,
      [check, '--local', 'upstream.json', '--out', 'report.json'],
      { cwd, encoding: 'utf8' }
    );

    expect(result.status).toBe(1);
    expect(
      JSON.parse(readFileSync(join(cwd, 'report.json'), 'utf8'))
    ).toMatchObject({
      bodyDrift: true,
      changedPaths: [],
      schemasAdded: [],
      schemasRemoved: [],
      changedSchemas: ['Forum']
    });
    expect(result.stderr).toContain(
      'Schemas whose shape changed (1):\n  - Forum'
    );

    execFileSync(
      process.execPath,
      [
        join(scripts, 'render-drift-issue.mjs'),
        '--report',
        'report.json',
        '--title',
        'title.txt',
        '--body',
        'body.md'
      ],
      { cwd }
    );
    expect(readFileSync(join(cwd, 'body.md'), 'utf8')).toContain(
      '**Schemas whose shape changed under us (1)**\n\n- `Forum`'
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
