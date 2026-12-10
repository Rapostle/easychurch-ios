// Ministries iOS workflow: (1) audio keeps playing with the screen off, (2) version 1.0.1 so Apple accepts it as an update.
// Edits .github/workflows/ministries-ios (1).yml only. Safe to run twice. Mismatch stops with NOTHING WAS CHANGED.
// Run it inside the folder that holds the easychurch-ios repository (the one you push from).
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const abort = (m) => { console.error('ABORT: ' + m + '\nNOTHING WAS CHANGED.'); process.exit(1); };
const F = '.github/workflows/ministries-ios (1).yml';
if (!fs.existsSync(path.join(root, F))) abort(F + ' not found. Run this inside the easychurch-ios repository folder, after git pull.');
let t = fs.readFileSync(path.join(root, F), 'utf8');
if (t.includes('AVAudioSession') && t.includes('MARKETING_VERSION=1.0.1')) { console.log('Already patched.'); process.exit(0); }
const A = '      - name: Write App Store Connect API key\n';
if (t.split(A).length !== 2) abort('anchor "Write App Store Connect API key" not found exactly once');
const STEP = Buffer.from('ICAgICAgLSBuYW1lOiBBdWRpbyBrZWVwcyBwbGF5aW5nIHdpdGggdGhlIHNjcmVlbiBvZmYgKEFWQXVkaW9TZXNzaW9uKQogICAgICAgIHdvcmtpbmctZGlyZWN0b3J5OiBtaW5pc3RyaWVzCiAgICAgICAgcnVuOiB8CiAgICAgICAgICBBRD1pb3MvQXBwL0FwcC9BcHBEZWxlZ2F0ZS5zd2lmdAogICAgICAgICAgcGVybCAtMHBpIC1lICdzL2ltcG9ydCBDYXBhY2l0b3Jcbi9pbXBvcnQgQ2FwYWNpdG9yXG5pbXBvcnQgQVZGb3VuZGF0aW9uXG4vOyBzLyhkaWRGaW5pc2hMYXVuY2hpbmdXaXRoT3B0aW9uc1teXG5dKlx7XG4pLyQxICAgICAgICB0cnk/IEFWQXVkaW9TZXNzaW9uLnNoYXJlZEluc3RhbmNlKCkuc2V0Q2F0ZWdvcnkoLnBsYXliYWNrLCBtb2RlOiAuZGVmYXVsdCwgb3B0aW9uczogW10pXG4gICAgICAgIHRyeT8gQVZBdWRpb1Nlc3Npb24uc2hhcmVkSW5zdGFuY2UoKS5zZXRBY3RpdmUodHJ1ZSlcbi8nICIkQUQiCiAgICAgICAgICBncmVwIC1xICdBVkF1ZGlvU2Vzc2lvbicgIiRBRCIgfHwgeyBlY2hvICdBcHBEZWxlZ2F0ZSB3YXMgbm90IHBhdGNoZWQnOyBleGl0IDE7IH0KICAgICAgICAgIHNlZCAtbiAnMSwxNnAnICIkQUQiCgo=', 'base64').toString('utf8');
if (!t.includes('AVAudioSession')) t = t.replace(A, () => STEP + A);
if (t.split('MARKETING_VERSION=1.0.0').length !== 2) abort('MARKETING_VERSION=1.0.0 not found exactly once');
t = t.replace('MARKETING_VERSION=1.0.0', 'MARKETING_VERSION=1.0.1');
const stamp = Date.now();
const bdir = path.join(root, '.patch-backup-iosaudio-' + stamp);
fs.mkdirSync(bdir, { recursive: true });
fs.copyFileSync(path.join(root, F), path.join(bdir, 'ministries-ios.yml'));
fs.writeFileSync(path.join(root, F), t);
console.log('Applied. Backup: .patch-backup-iosaudio-' + stamp);
