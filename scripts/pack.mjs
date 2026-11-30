// Packs every package into release/, named without versions so addresses only change by release
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';

rmSync(`release`, { recursive: true, force: true });
mkdirSync(`release`);
execFileSync(`npm`, [`pack`, ...readdirSync(`packages`).flatMap((name) => [`--workspace`, `packages/${name}`]), `--pack-destination`, `release`], { stdio: `inherit` });
for (const file of readdirSync(`release`)) renameSync(`release/${file}`, `release/${file.replace(/^amykapernick-(.+)-\d+\.\d+\.\d+\.tgz$/, `$1.tgz`)}`);
