import { describe, expect, it } from 'vitest';
import { decouper, prefixePourHotes, type Besoin } from '../vlsm';

describe('vlsm.ts', () => {
  it('choisit le plus petit préfixe avec plancher /30', () => {
    expect(prefixePourHotes(1)).toBe(30);
    expect(prefixePourHotes(2)).toBe(30);
    expect(prefixePourHotes(3)).toBe(29);
    expect(prefixePourHotes(60)).toBe(26);
    expect(prefixePourHotes(62)).toBe(26);
    expect(prefixePourHotes(63)).toBe(25);
  });

  it('découpe du plus grand au plus petit et calcule les blocs libres en CIDR', () => {
    const besoins: Besoin[] = [
      { id: '1', nom: 'Admin', vlan: 99, hotes: 10 },
      { id: '2', nom: 'Utilisateurs', vlan: 10, hotes: 60 },
      { id: '3', nom: 'Serveurs', vlan: 30, hotes: 25 },
      { id: '4', nom: 'Wi-Fi', vlan: 20, hotes: 50 },
    ];

    const res = decouper('192.168.10.0/24', besoins);
    expect(res.ok).toBe(true);
    expect(res.sousReseaux.map((s) => `${s.nom}:${s.cidr}`)).toEqual([
      'Utilisateurs:192.168.10.0/26',
      'Wi-Fi:192.168.10.64/26',
      'Serveurs:192.168.10.128/27',
      'Admin:192.168.10.160/28',
    ]);
    expect(res.blocsLibres.map((b) => b.cidr)).toEqual([
      '192.168.10.176/28',
      '192.168.10.192/26',
    ]);
  });

  it('garantit que chaque sous-réseau est aligné sur sa taille', () => {
    const besoins: Besoin[] = [
      { id: '1', nom: 'A', vlan: 10, hotes: 120 },
      { id: '2', nom: 'B', vlan: 20, hotes: 55 },
      { id: '3', nom: 'C', vlan: 30, hotes: 20 },
      { id: '4', nom: 'D', vlan: 40, hotes: 2 },
    ];

    const res = decouper('10.0.0.0/24', besoins);
    expect(res.ok).toBe(true);
    for (const sr of res.sousReseaux) {
      expect(sr.reseau % sr.totalAdresses).toBe(0);
    }
  });

  it('gère un réseau exactement plein sans bloc libre', () => {
    const besoins: Besoin[] = [
      { id: '1', nom: 'A', vlan: 10, hotes: 120 },
      { id: '2', nom: 'B', vlan: 20, hotes: 60 },
      { id: '3', nom: 'C', vlan: 30, hotes: 60 },
    ];

    const res = decouper('192.168.1.0/24', besoins);
    expect(res.ok).toBe(true);
    expect(res.adressesUtilisees).toBe(256);
    expect(res.blocsLibres).toEqual([]);
  });

  it('signale clairement un débordement avec adresses demandées et disponibles', () => {
    const besoins: Besoin[] = [
      { id: '1', nom: 'A', vlan: 10, hotes: 150 },
      { id: '2', nom: 'B', vlan: 20, hotes: 100 },
    ];

    const res = decouper('192.168.1.0/24', besoins);
    expect(res.ok).toBe(false);
    expect(res.erreur?.code).toBe('DEBORDEMENT');
    expect(res.erreur?.demandees).toBe(384);
    expect(res.erreur?.disponibles).toBe(256);
  });

  it('refuse un VLAN en double', () => {
    const besoins: Besoin[] = [
      { id: '1', nom: 'A', vlan: 10, hotes: 10 },
      { id: '2', nom: 'B', vlan: 10, hotes: 20 },
    ];

    const res = decouper('192.168.1.0/24', besoins);
    expect(res.ok).toBe(false);
    expect(res.erreur?.code).toBe('VLAN_DOUBLE');
    expect(res.erreur?.vlan).toBe(10);
  });

  it('refuse un VLAN hors plage 1-4094', () => {
    expect(
      decouper('192.168.1.0/24', [{ id: '1', nom: 'A', vlan: 0, hotes: 10 }]).erreur?.code
    ).toBe('VLAN_HORS_PLAGE');
    expect(
      decouper('192.168.1.0/24', [{ id: '1', nom: 'A', vlan: 4095, hotes: 10 }]).erreur?.code
    ).toBe('VLAN_HORS_PLAGE');
  });

  it('refuse un nom de service vide', () => {
    const res = decouper('192.168.1.0/24', [{ id: '1', nom: '   ', vlan: 10, hotes: 10 }]);
    expect(res.ok).toBe(false);
    expect(res.erreur?.code).toBe('NOM_VIDE');
  });
});
