'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const source=fs.readFileSync(process.env.DECODE_SOURCE||path.join(__dirname,'../assets/app.js'),'utf8');
const start=source.indexOf('function utf8Encode('),end=source.indexOf('function convert(');
assert(start>=0&&end>start);
const nodes={input:{value:''},detectList:{innerHTML:''},status:{textContent:'',className:''}};
const ctx=vm.createContext({TextEncoder,TextDecoder,Uint8Array,atob,btoa,console,$:id=>nodes[id]??(nodes[id]={innerHTML:'',textContent:'',className:''}),setStatus(){}});
vm.runInContext(source.slice(start,end),ctx);
const db=(method,value)=>{ctx.sample=value;return vm.runInContext(method+'(sample)',ctx)};
const roundtrip=value=>db('morseDecode',db('morseEncode',value));
const d=source.indexOf('function detect('),e=source.indexOf('function autoDecode(',d);assert(d>=0&&e>d);
vm.runInContext(source.slice(d,e),ctx);
function detected(value){nodes.input.value=value;return Array.from(vm.runInContext('detect(false)',ctx),x=>x.method)}
test('existing A-Z/0-9 and spaces still round trip',()=>{
 for(const value of ['','HELLO 123','SOS','ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789',' A  B '])assert.equal(roundtrip(value),value);
});
test('standard punctuation including literal slash is encoded, not lost as a word divider',()=>{
 const input='A/B. C, 12? @()=+-:\'"';assert.equal(roundtrip(input),input);
 assert.equal(db('morseEncode','/'),'-..-.');assert.equal(db('morseDecode','-..-.'),'/');
});
test('unsupported input and unknown dot-dash tokens fail explicitly; no mixed raw text success',()=>{
 for(const value of ['......','... BAD ---','____','----..','-.-.-.-','constructor'])assert.throws(()=>db('morseDecode',value),/모스/);
 for(const value of ['한글','👋','ß'])assert.throws(()=>db('morseEncode',value),/모스/);
});
test('compact slash separator and normal whitespace-separated Morse remain valid',()=>{
 assert.equal(db('morseDecode','.../---/...'),'S O S');
 assert.equal(db('morseDecode','...   ---\n...'),'SOS');
 assert.equal(roundtrip('A\tB\nC'),'A B C');
});
test('detector only suggests Morse if all tokens are actually decodable',()=>{
 assert.equal(detected('......').includes('morse'),false);
 assert.equal(detected('... --- ......').includes('morse'),false);
 assert.equal(detected('... --- ...').includes('morse'),true);
 assert.equal(detected('.../---/...').includes('morse'),true);
});
