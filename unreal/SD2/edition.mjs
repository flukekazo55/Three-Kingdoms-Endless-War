import { resolve } from 'node:path';
import { roster as campaign } from '../roster.mjs';

const labels = ['กวนอู', 'เตียวหุย', 'เล่าปี่', 'จูล่ง', 'ขงเบ้ง', 'โจโฉ', 'ซุนเกี๋ยน', 'ลิโป้'];
export const refit = process.argv.includes('--sd3');
export const roster = refit ? ['zhuge-liang', 'cao-cao', 'sun-jian', 'lu-bu'] : campaign;
export const names = roster.map((id) => labels[campaign.indexOf(id)]);
export const edition = refit ? 'SD 03' : 'SD 02';
export const folder = resolve('unreal/Models', refit ? 'SD3' : 'SD2');
