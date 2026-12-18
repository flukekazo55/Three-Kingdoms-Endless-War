# Endless War SD 02

An isolated eight-hero 3D study using the project's own procedural character parts and weapon rigs. It leaves the campaign and previous exports in place. No API key, external model service or upload is involved.

## ดูโมเดล

เปิด `unreal/Models/SD2/index.html` ใน Chrome ที่รองรับ WebGL 2 แล้วเลือกตัวละคร ลากเพื่อหมุน เลื่อนเพื่อซูม และเลือกท่ายืน วิ่ง หรือโจมตี ปุ่มผมทองสลับไปยังโมเดล Evolution สำหรับดูตัวอย่าง ท่าโจมตีเล่นช้าลงในหน้าดูโมเดลเพื่อให้ตรวจท่าจับอาวุธได้ง่ายขึ้น

- `Before-After.png` เปรียบเทียบรุ่นเดิมทางซ้ายกับ SD 02 ทางขวา ด้วยกล้องและแสงชุดเดียวกัน แต่ละภาพจัดกรอบตามขนาดของตัวละคร
- `Lineup.png` และ `Evolution.png` รวมภาพทั้งแปดตัว
- แต่ละโฟลเดอร์มี `preview.html` ที่เปิดเดี่ยวได้, GLB ปกติและผมทอง, ไฟล์ Blender ของร่างปกติ และภาพเรนเดอร์หลายมุม
- เปิดไฟล์ `.blend` ใน Blender 5.3 แล้วกดเล่นดูท่ายืน วิ่ง และโจมตีในช่วงเฟรม 1–160 หรือเลือก Action แยกได้
- ยังไม่มีการสลับตัวละครในเกมจริง ไฟล์ชุดนี้เป็นโมเดลความละเอียดสูงสำหรับตรวจงาน ควรทดสอบงบสามเหลี่ยม วัสดุ และการเคลื่อนไหวกับกล้องในเกมก่อนนำไปใช้จริง

## Design notes

The existing Zhuge Liang, Cao Cao, Sun Jian and Lu Bu expressions have different painted details but use the same `paintedFace` surface in `Preview/court.js`. Cao Cao, Sun Jian and Lu Bu also share the shoulder and hand layout in `Preview/saber.js`. SD 02 sculpts the cheek, chin, nose and eye contours individually and changes their lower-body proportions, head-to-body ratios, hair silhouettes, clothing and gestures. The first four retain their individual portrait art, with smaller changes to shape, stance and costume.

The skin is bound from the project's existing joints. Metal is separated from the dyed surfaces using the painted colours. Idle, Run and Attack remain distinct clips in the GLBs. Hero-specific attack effects are inherited from the portable exporter. The viewer does not simulate combat, damage or ultimate skills.

## Rebuild locally

From the repository root with Node 24, the installed workspace dependencies, Playwright Chromium, Blender and the existing `unreal/Models/char-*.glb` reference exports available, run

```sh
node unreal/SD2/generate.mjs
blender -b --factory-startup --python-exit-code 1 --python unreal/SD2/blends.py
node unreal/SD2/sheets.mjs
node unreal/SD2/gallery.mjs
node unreal/SD2/check.mjs
```

To rebuild a single pair of GLBs, append a roster ID such as `lu-bu` to the first command. Append `-- lu-bu` to the Blender command for a single editable scene. Refresh the sheets and gallery after a partial rebuild. The gallery embeds compressed GLBs per hero so the browser can open the HTML from disk. Generated assets remain in the ignored `unreal/Models/SD2/` directory. This workflow never invokes the campaign exporter.
