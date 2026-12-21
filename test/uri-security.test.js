'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createRequire } = require('node:module');
const { once } = require('node:events');
const { performance } = require('node:perf_hooks');
const parse = require('parseuri');

const sdkRequire = createRequire(require.resolve('homey-api'));
const socketRequire = createRequire(sdkRequire.resolve('socket.io-client'));
const engineRequire = createRequire(sdkRequire.resolve('engine.io-client'));

test('both legacy transport clients resolve the source-verified local replacement', () => {
  const resolved = require.resolve('parseuri');
  assert.equal(socketRequire.resolve('parseuri'), resolved);
  assert.equal(engineRequire.resolve('parseuri'), resolved);
  assert.deepEqual(fs.readFileSync(resolved), fs.readFileSync(require.resolve('../vendor/uri-compat/index.cjs')));
  const locked = require('../package-lock.json');
  assert.equal(locked.packages['node_modules/parseuri'].name, 'flow-manager-uri-compat');
  assert.equal(locked.packages['node_modules/parseuri'].resolved, 'file:vendor/flow-manager-uri-compat-1.0.0.tgz');
  assert.equal(Object.values(locked.packages).some(p => p.name === 'parseuri' || /registry\.npmjs\.org\/parseuri\//.test(p.resolved || '')), false);
  assert.equal(locked.packages['node_modules/homey-api'].version, '3.21.3');
  assert.equal(typeof require('homey-api').HomeyAPI.createAppAPI, 'function');
});

test('transport URL parsing preserves protocol, host, explicit port, namespace and raw query', () => {
  const vectors = [
    ['http://192.168.178.20:8080', 'http', '192.168.178.20', '8080', '', ''],
    ['https://homey.example.test:443/api', 'https', 'homey.example.test', '443', '/api', ''],
    ['ws://Host.local:80/api/v1', 'ws', 'Host.local', '80', '/api/v1', ''],
    ['wss://my.homey.test/socket.io/?transport=websocket&x=a%20b', 'wss', 'my.homey.test', '', '/socket.io/', 'transport=websocket&x=a%20b'],
    ['https://[2001:db8::1]:443/api', 'https', '2001:db8::1', '443', '/api', ''],
    ['localhost:12345', '', 'localhost', '12345', '', ''],
    ['http://u:p@localhost:80/one//two.json?a=b#anchor', 'http', 'localhost', '80', '/one//two.json', 'a=b'],
  ];
  for (const [source, protocol, host, port, path, query] of vectors) {
    const actual = parse(source);
    assert.deepEqual([actual.source, actual.protocol, actual.host, actual.port, actual.path, actual.query], [source, protocol, host, port, path, query]);
  }
  const parsed = parse(vectors.at(-1)[0]);
  assert.deepEqual([parsed.userInfo, parsed.user, parsed.password, parsed.directory, parsed.file, parsed.anchor], ['u:p', 'u', 'p', '/one//', 'two.json', 'anchor']);
  assert.deepEqual(parsed.pathNames, ['one','two.json']);
  assert.deepEqual(parsed.queryKey, {a:'b'});
  assert.equal(parse(vectors[4][0]).ipv6uri, true);
});

test('oversized/malformed URI rejection and bounded parsing of adverse inputs', () => {
  assert.throws(() => parse('https://localhost/' + 'a'.repeat(100000)), RangeError);
  for (const bad of ['https://', 'ftp://host', 'https://[not-ip]', 'https://host:99999', 'http://host:x', 'http://host\\bad', 'http://host\n/path', 'http://host/path x']) assert.throws(() => parse(bad), TypeError);
  const started = performance.now();
  // Large valid inputs, multiple runs; no regex backtracking.
  for (let i=0; i<100; i++) {
    const raw = 'https://localhost/' + 'a'.repeat(6000) + '?x=y';
    assert.equal(parse(raw).query, 'x=y');
  }
  assert.ok(performance.now()-started < 3000, 'bounded parsing must complete promptly');
  const obj = parse('http://localhost/?__proto__=x&constructor=y&n=1&n=2').queryKey;
  assert.equal(Object.getPrototypeOf(obj), Object.prototype);
  assert.equal(obj.__proto__, 'x');
  assert.equal(obj.constructor, 'y');
  assert.equal(obj.n, '2');
});

test('actual Engine.IO and Socket.IO clients connect and exchange events over loopback WebSocket', { timeout: 8000 }, async () => {
  const WS = engineRequire('ws');
  const server = new WS.Server({ host:'127.0.0.1', port:0 });
  await once(server, 'listening');
  const port = server.address().port;
  const seen = [];
  let engine, socket, namespace;
  try {
    server.on('connection', (ws, req) => {
      const url = new URL(req.url, 'http://127.0.0.1');
      seen.push({path:url.pathname, probe:url.searchParams.get('probe'), eio:url.searchParams.get('EIO')});
      ws.send('0' + JSON.stringify({sid:'test-session',upgrades:[],pingInterval:25000,pingTimeout:5000}));
      if (url.pathname === '/socket.io/') ws.send('40');
      ws.on('message', data => {
        const msg = String(data);
        if (msg === '2') ws.send('3');
        else if (msg === '4engine-check') ws.send('4engine-ok');
        else if (msg.startsWith('40/api')) ws.send('40/api,');
        else if (msg === '42/api,["flow-check"]') ws.send('42/api,["flow-update",{"ok":true}]');
      });
    });
    engine = sdkRequire('engine.io-client')('ws://127.0.0.1:'+port+'?probe=engine', {transports:['websocket']});
    await once(engine, 'open');
    const message = once(engine, 'message');
    engine.send('engine-check');
    assert.deepEqual(await message, ['engine-ok']);
    engine.close();

    socket = sdkRequire('socket.io-client')('http://127.0.0.1:'+port+'?probe=socket', {transports:['websocket'],reconnection:false,forceNew:true,timeout:2000});
    await once(socket, 'connect');
    namespace = socket.io.socket('/api');
    namespace.open();
    await once(namespace, 'connect');
    const event=once(namespace, 'flow-update');
    namespace.emit('flow-check');
    assert.deepEqual(await event, [{ok:true}]);
    assert.deepEqual(seen, [{path:'/engine.io/',probe:'engine',eio:'3'},{path:'/socket.io/',probe:'socket',eio:'3'}]);
  } finally {
    namespace?.close(); socket?.close(); engine?.close();
    for (const client of server.clients) client.terminate();
    await new Promise(resolve => server.close(resolve));
  }
});
