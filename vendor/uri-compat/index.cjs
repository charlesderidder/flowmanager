'use strict';

const { URL } = require('node:url');
const { isIP } = require('node:net');
const MAX_URI_LENGTH = 8192;
const protocols = new Set(['http', 'https', 'ws', 'wss']);

// Intentionally scoped to the legacy transport contract used by Socket.IO 2
// and Engine.IO 3. No unbounded regexp or third-party URL parser is used.
module.exports = function parseTransportUri(source) {
  if (typeof source !== 'string') throw new TypeError('Expected URI string');
  if (source.length > MAX_URI_LENGTH) throw new RangeError('Transport URI exceeds 8192 characters');
  // Do not allow WHATWG URL to silently accept control characters/backslashes.
  for (const c of source) {
    const n = c.codePointAt(0);
    if (n <= 32 || n === 127 || n === 92) throw new TypeError('Invalid transport URI character');
  }
  let protocol = '', start = 0;
  // Only identify a scheme before the first path, query or fragment delimiter.
  const colon = source.indexOf(':');
  if (colon >= 0 && source.slice(colon, colon + 3) === '://'
      && !source.slice(0, colon).includes('/')
      && !source.slice(0, colon).includes('?')
      && !source.slice(0, colon).includes('#')) {
    protocol = source.slice(0, colon).toLowerCase();
    if (!protocols.has(protocol)) throw new TypeError('Unsupported transport URI scheme');
    start = colon + 3;
  }

  let authorityEnd = start;
  while (authorityEnd < source.length && !'/?#'.includes(source[authorityEnd])) authorityEnd++;
  const rawAuthority = source.slice(start, authorityEnd);
  const relative = source.slice(authorityEnd);
  if (protocol && !rawAuthority) throw new TypeError('Missing transport host');

  let userInfo = '', user = '', password = '', host = '', port = '', authority = rawAuthority;
  let ipv6uri = false;
  if (rawAuthority) {
    const at = rawAuthority.lastIndexOf('@');
    let hostPort = rawAuthority;
    if (at >= 0) {
      userInfo = rawAuthority.slice(0, at);
      hostPort = rawAuthority.slice(at + 1);
      const separator = userInfo.indexOf(':');
      user = separator < 0 ? userInfo : userInfo.slice(0, separator);
      password = separator < 0 ? '' : userInfo.slice(separator + 1);
    }
    if (hostPort.startsWith('[')) {
      const close = hostPort.indexOf(']');
      if (close < 0) throw new TypeError('Invalid IPv6 transport host');
      host = hostPort.slice(1, close);
      if (isIP(host) !== 6) throw new TypeError('Invalid IPv6 transport host');
      const suffix = hostPort.slice(close + 1);
      if (suffix && !suffix.startsWith(':')) throw new TypeError('Invalid transport port');
      port = suffix.slice(1);
      ipv6uri = true;
      authority = (at < 0 ? '' : userInfo + '@') + host + suffix;
    } else {
      const separator = hostPort.indexOf(':');
      if (separator >= 0) {
        host = hostPort.slice(0, separator);
        port = hostPort.slice(separator + 1);
      } else {
        host = hostPort;
      }
    }
    if (!host) throw new TypeError('Missing transport host');
    for (const c of port) if (c < '0' || c > '9') throw new TypeError('Invalid transport port');
    if (port && Number(port) > 65535) throw new TypeError('Invalid transport port');
    // Validate authority with Node's native WHATWG parser. Preserve the raw
    // host/explicit port/path for compatibility (URL normalizes some of these).
    const checked = new URL((protocol || 'http') + '://' + rawAuthority);
    if (!checked.hostname || checked.pathname !== '/' || checked.search || checked.hash)
      throw new TypeError('Invalid transport authority');
  }

  const hash = relative.indexOf('#');
  const beforeHash = hash < 0 ? relative : relative.slice(0, hash);
  const anchor = hash < 0 ? '' : relative.slice(hash + 1);
  const queryAt = beforeHash.indexOf('?');
  const path = queryAt < 0 ? beforeHash : beforeHash.slice(0, queryAt);
  const query = queryAt < 0 ? '' : beforeHash.slice(queryAt + 1);
  const slash = path.lastIndexOf('/');
  const last = path.slice(slash + 1);
  const dot = last.lastIndexOf('.');
  const file = dot >= 0 && dot < last.length - 1 ? last : '';
  const directory = file ? path.slice(0, slash + 1) : path;
  const pathNames = path.split('/').filter(Boolean);
  const queryKey = {};
  for (const field of query.split('&')) {
    const eq = field.indexOf('=');
    const key = eq < 0 ? field : field.slice(0, eq);
    if (key) Object.defineProperty(queryKey, key, {
      value: eq < 0 ? '' : field.slice(eq + 1),
      writable: true, enumerable: true, configurable: true
    });
  }
  return {
    source, protocol, authority, userInfo, user, password, host, port,
    relative, path, directory, file, query, anchor, ...(ipv6uri ? { ipv6uri: true } : {}),
    pathNames, queryKey
  };
};
