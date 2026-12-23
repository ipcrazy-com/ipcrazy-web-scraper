import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const extDir = path.join(root, 'extension');
const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });

const manifest = JSON.parse(fs.readFileSync(path.join(extDir, 'manifest.json'), 'utf8'));
const zipName = `ipcrazy-web-scraper-v${manifest.version}.zip`;
const zipPath = path.join(distDir, zipName);

if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

const pyScript = `
import os, zipfile, sys, hashlib
ext_dir, zip_path, license_path = sys.argv[1], sys.argv[2], sys.argv[3]
if not os.path.isfile(license_path):
    sys.stderr.write(f"ERROR: Required LICENSE file not found: {license_path}\\n")
    sys.exit(1)

FIXED_DATE = (2026, 12, 23, 0, 0, 0)
TEXT_EXTS = {'.js', '.mjs', '.json', '.html', '.css', '.svg', '.md', '.txt'}
count = 0

def write_deterministic(zf, full_path, arc_name):
    zi = zipfile.ZipInfo(arc_name, date_time=FIXED_DATE)
    zi.create_system = 3  # Unix (matches Ubuntu CI)
    zi.compress_type = zipfile.ZIP_DEFLATED
    zi.external_attr = 0o644 << 16
    with open(full_path, 'rb') as fh:
        raw = fh.read()
    ext = os.path.splitext(arc_name)[1].lower()
    if ext in TEXT_EXTS or arc_name == 'LICENSE':
        raw = raw.replace(b'\\r\\n', b'\\n')
    zf.writestr(zi, raw, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)

with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for root_dir, dirs, files in os.walk(ext_dir):
        dirs.sort()
        for f in sorted(files):
            if f.startswith('.') or f.endswith('.map'):
                continue
            full = os.path.join(root_dir, f)
            arc = os.path.relpath(full, ext_dir).replace(os.sep, '/')
            write_deterministic(zf, full, arc)
            count += 1
    write_deterministic(zf, license_path, 'LICENSE')
    count += 1
data = open(zip_path, 'rb').read()
sha = hashlib.sha256(data).hexdigest()
print(f"PACKED {zip_path} ({count} files, {len(data)} bytes / {len(data)/1024:.1f} KiB, sha256={sha})")
`;

const licensePath = path.join(root, 'LICENSE');
execFileSync('python', ['-c', pyScript, extDir, zipPath, licensePath], { stdio: 'inherit' });
