/**
 * patch-sass-loader.js
 * 
 * Script ini mem-patch sass-loader supaya pakai 'sass' (dart sass)
 * bukan 'node-sass' yang tidak kompatibel dengan Node modern.
 * 
 * Cara pakai:
 *   node patch-sass-loader.js
 * 
 * Jalankan SEKALI setelah `npm install --legacy-peer-deps`
 */

const fs = require('fs');
const path = require('path');

const loaderPath = path.join(__dirname, 'node_modules', 'sass-loader', 'lib', 'loader.js');

if (!fs.existsSync(loaderPath)) {
  console.error('❌ File tidak ditemukan:', loaderPath);
  console.error('   Pastikan sudah jalankan: npm install --legacy-peer-deps');
  process.exit(1);
}

let content = fs.readFileSync(loaderPath, 'utf8');

if (content.includes("require(\"sass\")") || content.includes("require('sass')")) {
  console.log('✅ sass-loader sudah di-patch sebelumnya. Tidak ada yang perlu dilakukan.');
  process.exit(0);
}

if (!content.includes("require(\"node-sass\")") && !content.includes("require('node-sass')")) {
  console.error('❌ Tidak menemukan require("node-sass") di file. Mungkin versi sass-loader berbeda.');
  process.exit(1);
}

content = content
  .replace('require("node-sass")', 'require("sass")')
  .replace("require('node-sass')", "require('sass')");

fs.writeFileSync(loaderPath, content, 'utf8');
console.log('✅ Berhasil patch sass-loader!');
console.log('   node-sass → sass (dart sass)');
console.log('');
console.log('Sekarang coba jalankan: npm start');