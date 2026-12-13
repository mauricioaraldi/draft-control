import os from 'node:os';

/**
 * Interfaces created by containers, VMs and VPNs, which other devices of the network can't reach
 */
const VIRTUAL_INTERFACE = /^(?:docker|br-|veth|virbr|vmnet|vboxnet|tun|tap|wg|tailscale|zt)/v;

/**
 * Tells if an IPv4 address belongs to a private (local network) range
 *
 * @param {string} address The IPv4 address
 * @returns {boolean} If the address is private
 */
function isPrivate(address) {
  const [first, second] = address.split('.').map(Number);

  return (
    first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
  );
}

/**
 * Finds the IPv4 address of this machine in the local network, so other devices can reach it
 *
 * @author mauricio.araldi
 * @since 0.10.0
 *
 * @param {NodeJS.Dict<os.NetworkInterfaceInfo[]>} [interfaces] Network interfaces of the machine
 * @returns {string | null} The local network address, if any
 */
export default function getLanAddress(interfaces = os.networkInterfaces()) {
  const addresses = Object.entries(interfaces)
    .filter(([name]) => !VIRTUAL_INTERFACE.test(name))
    .flatMap(([, infos]) => infos ?? [])
    .filter((info) => info.family === 'IPv4' && !info.internal)
    .map((info) => info.address);

  return addresses.find((address) => isPrivate(address)) ?? addresses[0] ?? null;
}
