# Endless War · SD 03

รุ่นทดลองปรับสัดส่วนและการถืออาวุธของขงเบ้ง โจโฉ ซุนเกี๋ยน และลิโป้ ออกแบบต่อจากโมเดลและกระดูกของโปรเจกต์เดิม ไฟล์ SD 02 และตัวละครที่ใช้อยู่ในเกมยังคงเดิม

## วิธีดู

เปิด `index.html` ใน Chrome ที่รองรับ WebGL 2 เลือกตัวละครแล้วลากเพื่อหมุน เลื่อนหรือจีบเพื่อซูม ใช้ปุ่มยืน วิ่ง โจมตี พัก และผมทองเพื่อดูโมเดลแต่ละช่วง หน้าดูตัวอย่างเล่นท่าโจมตีที่ 48% ของความเร็วจริงเพื่อให้ดูข้อมือได้ง่าย

- `Before-After.png` เปรียบเทียบ SD 02 ทางซ้ายกับ SD 03 ทางขวาของแต่ละคู่ ภาพจัดกรอบให้เห็นอาวุธครบ จึงอาจมีขนาดต่างกันเล็กน้อย
- `Lineup.png`, `Windup.png`, `Attack.png` และ `Evolution.png` แสดงท่ายืน จังหวะง้าง จังหวะปล่อยสกิล และร่างผมทอง
- `Weapons.png` แสดงอาวุธทั้งสี่ชิ้น เปิด GLB ของอาวุธใน Blender เพื่อหมุนดูหรือปรับแต่ง จุดกำเนิดของอาวุธอยู่กลางด้ามจับ
- แต่ละโฟลเดอร์มี GLB ตัวละครปกติและผมทอง, Blender ของร่างปกติพร้อมกระดูกและท่ายืน วิ่ง โจมตีในช่วงเฟรม 1–160 และหน้า `preview.html` สำหรับดูแยกตัว

| ตัวละคร | ไฟล์อาวุธ                        | การปรับ                                                  |
| ------ | ------------------------------ | ------------------------------------------------------- |
| ขงเบ้ง  | `zhuge-liang/jade-fan.glb`     | ขนพัดสีขาวซ้อนชั้น ใบเขียวประดับหยก ปรับแนวแขนให้พ้นใบหน้า         |
| โจโฉ   | `cao-cao/seven-star-sword.glb` | ใบดาบสีน้ำเงินมีสันและลายดาวเจ็ดดวง กระบังดาบปีกทอง             |
| ซุนเกี๋ยน | `sun-jian/tiger-dao.glb`       | กลับด้านคมเงินและปลายดาบลายเสือ 180° รอบแกนด้าม โดยคงท่าจับเดิม |
| ลิโป้    | `lu-bu/sky-halberd.glb`        | ปลายทวนกับใบจันทร์เสี้ยวแยกชัด ขยับด้ามตามแนวแกนขณะแทง          |

## Rebuild

Use the existing workspace tools and keep the SD 02 GLBs for comparison. From the repository root run

```sh
node unreal/SD2/generate.mjs --sd3
blender -b --factory-startup --python-exit-code 1 --python unreal/SD2/blends.py -- --sd3
node unreal/SD2/sheets.mjs --sd3
node unreal/SD2/gallery.mjs --sd3
node unreal/SD2/check.mjs --sd3
python3 unreal/SD2/refit/package.py
```

The explicit `--sd3` flag selects the four-character roster and `unreal/Models/SD3`. Without the flag the existing eight-character SD 02 workflow still applies. The SD 03 model uses the right palm as the weapon parent. Its halberd can slide along the shaft during a thrust. The other weapons stay fixed relative to the palm. The package check validates those channels in both skin variants. These are high-detail review assets. Gameplay data, live character selection, engine imports and collision volumes are unchanged.
