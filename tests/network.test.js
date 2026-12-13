import assert from 'node:assert/strict';
import { test } from 'node:test';
import getLanAddress from '../app/network.js';

/**
 * Builds the info of a network address, as os.networkInterfaces() gives it
 *
 * @param {string} address IPv4 or IPv6 address of the interface
 * @param {object} [options] Other fields of the info
 * @returns {object} The address info
 */
const info = (address, options = {}) => ({
  address,
  family: address.includes(':') ? 'IPv6' : 'IPv4',
  internal: false,
  ...options,
});

test('finds the local network IPv4 address', () => {
  const interfaces = {
    lo: [info('127.0.0.1', { internal: true }), info('::1', { internal: true })],
    wlan0: [info('192.168.18.44'), info('fe80::1')],
  };

  assert.equal(getLanAddress(interfaces), '192.168.18.44');
});

test('ignores containers and VPNs', () => {
  const interfaces = {
    docker0: [info('172.17.0.1')],
    tailscale0: [info('100.64.0.2')],
    eth0: [info('10.0.0.5')],
  };

  assert.equal(getLanAddress(interfaces), '10.0.0.5');
});

test('prefers private addresses over public ones', () => {
  const interfaces = {
    eth0: [info('203.0.113.7')],
    eth1: [info('192.168.0.10')],
  };

  assert.equal(getLanAddress(interfaces), '192.168.0.10');
});

test('gives null when there is no network', () => {
  assert.equal(getLanAddress({ lo: [info('127.0.0.1', { internal: true })] }), null);
});
