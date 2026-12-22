import { describe, expect, it } from 'vitest';
import {
  details,
  enBinaire,
  estPrive,
  ipVersNombre,
  lireCidr,
  masque,
  masqueInverse,
  nombreVersIp,
} from '../ip';

describe('ip.ts', () => {
  it('convertit des adresses IPv4 en entier non signé et inversement', () => {
    expect(ipVersNombre('0.0.0.0')).toBe(0);
    expect(ipVersNombre('192.168.10.1')).toBe(3232238081);
    expect(ipVersNombre('255.255.255.255')).toBe(4294967295);
    expect(nombreVersIp(3232238081)).toBe('192.168.10.1');
    expect(nombreVersIp(4294967295)).toBe('255.255.255.255');
  });

  it('refuse les zéros en tête, les octets > 255 et les espaces internes', () => {
    expect(() => ipVersNombre('01.2.3.4')).toThrow();
    expect(() => ipVersNombre('192.168.00.1')).toThrow();
    expect(() => ipVersNombre('256.0.0.1')).toThrow();
    expect(() => ipVersNombre('192. 168.1.1')).toThrow();
    expect(() => ipVersNombre('192.168.1')).toThrow();
  });

  it('ramène une adresse hôte à son adresse réseau et signale la correction', () => {
    const info = lireCidr('192.168.10.42/24');
    expect(info.cidr).toBe('192.168.10.0/24');
    expect(info.corrige).toBe(true);

    const exact = lireCidr('192.168.10.0/24');
    expect(exact.corrige).toBe(false);
  });

  it('calcule correctement masque et masque inverse pour /0, /24 et /32', () => {
    expect(nombreVersIp(masque(0))).toBe('0.0.0.0');
    expect(nombreVersIp(masqueInverse(0))).toBe('255.255.255.255');
    expect(nombreVersIp(masque(24))).toBe('255.255.255.0');
    expect(nombreVersIp(masqueInverse(24))).toBe('0.0.0.255');
    expect(nombreVersIp(masque(32))).toBe('255.255.255.255');
    expect(nombreVersIp(masqueInverse(32))).toBe('0.0.0.0');
  });

  it('gère le cas /0 sans erreur de décalage 32 bits', () => {
    const d = details('10.20.30.40/0');
    expect(d.reseauIp).toBe('0.0.0.0');
    expect(d.diffusionIp).toBe('255.255.255.255');
    expect(d.premiereIp).toBe('0.0.0.1');
    expect(d.derniereIp).toBe('255.255.255.254');
    expect(d.totalAdresses).toBe(4294967296);
    expect(d.nombreHotes).toBe(4294967294);
  });

  it('gère le cas /31 avec 2 hôtes utilisables (RFC 3021)', () => {
    const d = details('10.0.0.4/31');
    expect(d.reseauIp).toBe('10.0.0.4');
    expect(d.premiereIp).toBe('10.0.0.4');
    expect(d.derniereIp).toBe('10.0.0.5');
    expect(d.diffusionIp).toBe('10.0.0.5');
    expect(d.nombreHotes).toBe(2);
  });

  it('gère le cas /32 avec 1 hôte utilisable', () => {
    const d = details('192.168.1.99/32');
    expect(d.reseauIp).toBe('192.168.1.99');
    expect(d.premiereIp).toBe('192.168.1.99');
    expect(d.derniereIp).toBe('192.168.1.99');
    expect(d.diffusionIp).toBe('192.168.1.99');
    expect(d.nombreHotes).toBe(1);
  });

  it('détecte les adresses privées RFC 1918 et les publiques', () => {
    expect(estPrive('10.0.0.1')).toBe(true);
    expect(estPrive('172.16.0.1')).toBe(true);
    expect(estPrive('172.31.255.254')).toBe(true);
    expect(estPrive('192.168.10.0')).toBe(true);
    expect(estPrive('172.15.255.255')).toBe(false);
    expect(estPrive('172.32.0.1')).toBe(false);
    expect(estPrive('8.8.8.8')).toBe(false);
  });

  it('formate correctement une adresse en binaire sur 4 octets', () => {
    expect(enBinaire(ipVersNombre('192.168.10.0'))).toBe('11000000.10101000.00001010.00000000');
  });
});
