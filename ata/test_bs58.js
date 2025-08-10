const bs58 = require('bs58');

console.log('Type of bs58:', typeof bs58);
console.log('bs58 object:', bs58);

if (bs58 && typeof bs58.decode === 'function') {
    console.log('bs58.decode is a function.');
    try {
        const testEncode = bs58.encode(Buffer.from('hello world'));
        console.log('Encoded "hello world":', testEncode);
        const testDecode = bs58.decode(testEncode);
        console.log('Decoded again:', testDecode.toString());
    } catch (e) {
        console.error('Error during bs58 test encode/decode:', e);
    }
} else {
    console.log('bs58.decode is NOT a function.');
}

if (bs58 && bs58.default && typeof bs58.default.decode === 'function') {
    console.log('bs58.default.decode IS a function.');
} else {
    console.log('bs58.default.decode is NOT a function.');
}