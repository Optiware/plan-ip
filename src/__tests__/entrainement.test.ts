import { describe, expect, it } from 'vitest';
import { corrigerExercice, genererExercice } from '../entrainement';
import { decouper } from '../vlsm';

const DEPART = '192.168.10.0/24';
const solution = decouper(DEPART, [
  { id: 'a', nom: 'Utilisateurs', vlan: 10, hotes: 60 },
  { id: 'b', nom: 'Wi-Fi', vlan: 20, hotes: 50 },
]).sousReseaux;

const reponse = (reseau: string, prefixe = '/26') => ({ reseau, prefixe });

describe('corrigerExercice', () => {
  it('accepte deux blocs de même taille échangés', () => {
    const { score } = corrigerExercice(DEPART, solution, {
      a: reponse('192.168.10.64'),
      b: reponse('192.168.10.0', '26'),
    });
    expect(score).toBe(2);
  });

  it('refuse deux réponses qui se chevauchent', () => {
    const { score } = corrigerExercice(DEPART, solution, {
      a: reponse('192.168.10.0'),
      b: reponse('192.168.10.0'),
    });
    expect(score).toBe(0);
  });

  it('refuse un réseau mal aligné, hors du départ, vide ou un mauvais préfixe', () => {
    for (const a of [
      reponse('192.168.10.32'),
      reponse('192.168.11.0'),
      reponse(''),
      reponse('192.168.10.0', '/25'),
    ]) {
      expect(corrigerExercice(DEPART, solution, { a }).lignes[0].toutOk).toBe(false);
    }
  });
});

describe('genererExercice', () => {
  it('tire toujours un exercice faisable', () => {
    for (let i = 0; i < 300; i++) {
      const exo = genererExercice();
      expect(decouper(exo.reseauDepart, exo.besoins).ok).toBe(true);
      expect(exo.solution).toHaveLength(exo.besoins.length);
    }
  });
});
