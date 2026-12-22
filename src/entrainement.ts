/**
 * Génération et correction d'exercices VLSM pour l'onglet Entraînement.
 */

import { ipVersNombre, lireCidr, tailleBloc } from './ip';
import { decouper, type Besoin, type SousReseau } from './vlsm';

export interface ExerciceVlsm {
  reseauDepart: string;
  besoins: Besoin[];
  solution: SousReseau[];
}

export interface ReponseLigne {
  reseau: string;
  prefixe: string;
}

export interface CorrectionLigne {
  id: string;
  reseauOk: boolean;
  prefixeOk: boolean;
  toutOk: boolean;
  attenduReseau: string;
  attenduPrefixe: string;
}

const RESEAUX_BASES = [
  { cidr: '192.168.10.0/24', capacite: 256 },
  { cidr: '192.168.50.0/24', capacite: 256 },
  { cidr: '172.16.20.0/23', capacite: 512 },
  { cidr: '10.10.0.0/22', capacite: 1024 },
  { cidr: '192.168.100.0/25', capacite: 128 },
];

const NOMS_SERVICES = [
  'Utilisateurs',
  'Serveurs',
  'Wi-Fi',
  'Administration',
  'Comptabilite',
  'Imprimantes',
  'Atelier',
  'Direction',
];

function entierAleatoire(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function genererExercice(): ExerciceVlsm {
  const base = RESEAUX_BASES[entierAleatoire(0, RESEAUX_BASES.length - 1)];
  const nbServices = base.capacite <= 128 ? 3 : 4;

  // Mélange simple des noms pour éviter les doublons
  const noms = [...NOMS_SERVICES].sort(() => Math.random() - 0.5).slice(0, nbServices);

  // Répartit le budget d'adresses pour que l'exercice tienne toujours dans le réseau parent
  let budgetRestant = Math.floor(base.capacite * 0.75);
  const besoins: Besoin[] = [];

  for (let i = 0; i < nbServices; i++) {
    const restants = nbServices - i;
    const maxBloc = Math.max(4, Math.floor(budgetRestant / restants));
    const maxHotes = Math.max(2, Math.min(maxBloc - 2, Math.floor(base.capacite / 2) - 2));
    const minHotes = Math.min(maxHotes, 2);
    const hotes = entierAleatoire(minHotes, maxHotes);

    const tailleReelle = 2 ** Math.max(2, Math.ceil(Math.log2(hotes + 2)));
    budgetRestant = Math.max(4 * (restants - 1), budgetRestant - tailleReelle);

    besoins.push({
      id: `exo-${i + 1}`,
      nom: noms[i],
      vlan: (i + 1) * 10,
      hotes,
    });
  }

  const resultat = decouper(base.cidr, besoins);
  if (!resultat.ok) {
    // Repli garanti si le tirage aléatoire dépasse malgré la marge
    const repliBesoins: Besoin[] = [
      { id: 'exo-1', nom: 'Utilisateurs', vlan: 10, hotes: 50 },
      { id: 'exo-2', nom: 'Serveurs', vlan: 20, hotes: 20 },
      { id: 'exo-3', nom: 'Administration', vlan: 30, hotes: 10 },
    ];
    const repli = decouper('192.168.20.0/24', repliBesoins);
    return {
      reseauDepart: '192.168.20.0/24',
      besoins: repliBesoins,
      solution: repli.sousReseaux,
    };
  }

  return {
    reseauDepart: base.cidr,
    besoins,
    solution: resultat.sousReseaux,
  };
}

function lireAdresse(texte: string): number | null {
  try {
    return ipVersNombre(texte);
  } catch {
    return null;
  }
}

/**
 * Plusieurs réponses peuvent être justes (deux blocs de même taille s'échangent).
 * Un réseau est donc accepté s'il est aligné, dans le réseau de départ, et s'il ne
 * chevauche aucune autre réponse.
 */
export function corrigerExercice(
  reseauDepart: string,
  solution: SousReseau[],
  reponses: Record<string, ReponseLigne>
): { lignes: CorrectionLigne[]; score: number; total: number } {
  const parent = lireCidr(reseauDepart);
  const finParent = parent.reseau + tailleBloc(parent.prefixe);

  const blocs = solution.map((sr) => ({
    id: sr.id,
    debut: lireAdresse(reponses[sr.id]?.reseau ?? ''),
    taille: tailleBloc(sr.prefixe),
  }));

  const lignes: CorrectionLigne[] = solution.map((sr, i) => {
    const { debut, taille } = blocs[i];
    const prefixeSaisi = (reponses[sr.id]?.prefixe ?? '').trim().replace(/^\//, '');
    const prefixeOk = prefixeSaisi === String(sr.prefixe);
    const reseauOk =
      debut !== null &&
      debut % taille === 0 &&
      debut >= parent.reseau &&
      debut + taille <= finParent &&
      blocs.every(
        (autre) =>
          autre.id === sr.id ||
          autre.debut === null ||
          debut + taille <= autre.debut ||
          autre.debut + autre.taille <= debut
      );

    return {
      id: sr.id,
      reseauOk,
      prefixeOk,
      toutOk: reseauOk && prefixeOk,
      attenduReseau: sr.reseauIp,
      attenduPrefixe: `/${sr.prefixe}`,
    };
  });

  const score = lignes.filter((l) => l.toutOk).length;
  return { lignes, score, total: lignes.length };
}
