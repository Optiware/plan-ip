import { describe, expect, it } from 'vitest';
import {
  genererConfigCommutateur,
  genererConfigRouteur,
  genererCsv,
  nettoyerNomIos,
  protegerCelluleCsv,
} from '../export';
import { decouper } from '../vlsm';

const planTest = decouper('192.168.10.0/24', [
  { id: '1', nom: 'Direction Générale', vlan: 20, hotes: 20 },
  { id: '2', nom: 'Wi-Fi Invités!', vlan: 10, hotes: 50 },
]).sousReseaux;

describe('export.ts', () => {
  it('nettoie les noms pour Cisco IOS (accents, espaces, caractères spéciaux)', () => {
    expect(nettoyerNomIos('Direction Générale')).toBe('Direction_Generale');
    expect(nettoyerNomIos('Wi-Fi Invités!')).toBe('Wi-Fi_Invites');
    expect(nettoyerNomIos('   ')).toBe('VLAN');
  });

  it('génère une configuration Cisco IOS router-on-a-stick complète', () => {
    const cfg = genererConfigRouteur(planTest, 'GigabitEthernet0/0');
    expect(cfg).toContain('interface GigabitEthernet0/0\n no ip address\n no shutdown');
    expect(cfg).toContain('interface GigabitEthernet0/0.10');
    expect(cfg).toContain('encapsulation dot1Q 10');
    expect(cfg).toContain('ip address 192.168.10.1 255.255.255.192');
    expect(cfg).toContain('ip dhcp excluded-address 192.168.10.1');
    expect(cfg).toContain('ip dhcp pool VLAN_10_Wi-Fi_Invites');
    expect(cfg).toContain('default-router 192.168.10.1');
  });

  it('génère la configuration des VLAN du commutateur et du port trunk', () => {
    const cfg = genererConfigCommutateur(planTest, 'GigabitEthernet0/1');
    expect(cfg).toContain('vlan 10\n name Wi-Fi_Invites');
    expect(cfg).toContain('vlan 20\n name Direction_Generale');
    expect(cfg).toContain('switchport mode trunk');
    expect(cfg).toContain('switchport trunk allowed vlan 10,20');
  });

  it('protège les cellules CSV contre les formules tableur', () => {
    expect(protegerCelluleCsv('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(protegerCelluleCsv('+1+1')).toBe("'+1+1");
    expect(protegerCelluleCsv('-10')).toBe("'-10");
    expect(protegerCelluleCsv('@cmd')).toBe("'@cmd");
    expect(protegerCelluleCsv('a;b')).toBe('"a;b"');
  });

  it('génère un CSV avec séparateur point-virgule et colonnes attendues', () => {
    const csv = genererCsv(planTest, 'fr');
    const lignes = csv.split('\n');
    expect(lignes[0]).toContain('Service;VLAN;Hôtes demandés;Réseau');
    expect(lignes.length).toBe(3);
    expect(lignes[1]).toContain('Wi-Fi Invités!;10;50;192.168.10.0;/26');
  });
});
