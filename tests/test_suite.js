// common.js içindeki saf yardımcı fonksiyonların testleri: node tests/test_suite.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const context = vm.createContext({ URL });
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'common.js'), 'utf8'), context);
const { getVideoIDFromUrl, formatTime } = context;

let failures = 0;

function assertEqual(actual, expected, message) {
    if (actual === expected) {
        console.log(`PASS: ${message}`);
    } else {
        console.error(`FAIL: ${message} (expected ${expected}, got ${actual})`);
        failures++;
    }
}

const ID = 'dQw4w9WgXcQ';

console.log('--- Testing getVideoIDFromUrl ---');
assertEqual(getVideoIDFromUrl(`https://www.youtube.com/watch?v=${ID}`), ID, 'Standard Watch URL');
assertEqual(getVideoIDFromUrl(`https://www.youtube.com/shorts/${ID}`), ID, 'Shorts URL');
assertEqual(getVideoIDFromUrl(`https://www.youtube.com/shorts/${ID}?feature=share`), ID, 'Shorts URL with params');
assertEqual(getVideoIDFromUrl(`https://m.youtube.com/shorts/${ID}`), ID, 'Mobile Shorts URL');
assertEqual(getVideoIDFromUrl(`https://www.youtube.com/live/${ID}`), ID, 'Live URL');
assertEqual(getVideoIDFromUrl('https://www.youtube.com/'), null, 'YouTube home page');
assertEqual(getVideoIDFromUrl('https://google.com'), null, 'Other site');

console.log('\n--- Testing formatTime ---');
assertEqual(formatTime(0), '00:00', '0 seconds');
assertEqual(formatTime(65), '01:05', '65 seconds');
assertEqual(formatTime(3600), '1:00:00', '3600 seconds');
assertEqual(formatTime(3665), '1:01:05', '3665 seconds');

if (failures > 0) {
    console.error(`\n${failures} tests failed.`);
    process.exit(1);
}
console.log('\nAll tests passed.');
