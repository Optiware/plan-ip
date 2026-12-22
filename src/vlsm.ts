/**
 * Algorithme pur de découpage VLSM (Variable Length Subnet Mask).
 * Trie les besoins du plus grand au plus petit, aligne chaque bloc
 * sur un multiple de sa taille et calcule les blocs CIDR libres restants.
 */

import { details, lireCidr, nombreVersIp, tailleBloc } from './ip';

export interface Besoin {
  id: string;
  nom: string;
  vlan: number;
  hotes: number;
}

export interface SousReseau {
  id: string;
  nom: string;
  vlan: number;
  hotesDemandes: number;
  cidr: string;
  prefixe: number;
  reseau: number;
  reseauIp: string;
  masqueIp: string;
  masqueInverseIp: string;
  premiereIp: string;
  derniereIp: string;
  diffusion: number;
  diffusionIp: string;
  totalAdresses: number;
  hotesDisponibles: number;
  tauxOccupation: number;
}

export interface BlocLibre {
  reseau: number;
  reseauIp: string;
  prefixe: number;
  cidr: string;
  taille: number;
}

export type CodeErreurVlsm =
  | 'CIDR_INVALIDE'
  | 'NOM_VIDE'
  | 'VLAN_HORS_PLAGE'
  | 'VLAN_DOUBLE'
  | 'HOTES_INVALIDES'
  | 'DEBORDEMENT';

export interface ErreurVlsm {
  code: CodeErreurVlsm;
  message: string;
  vlan?: number;
  demandees?: number;
  disponibles?: number;
}

export interface ResultatVlsm {
  ok: boolean;
  erreur?: ErreurVlsm;
  reseauParent?: {
    cidr: string;
    reseau: number;
    prefixe: number;
    totalAdresses: number;
    corrige: boolean;
    adresseSaisieIp: string;
  };
  sousReseaux: SousReseau[];
  blocsLibres: BlocLibre[];
  adressesUtilisees: number;
  adressesDisponibles: number;
}

/**
 * Calcule le plus petit préfixe pouvant contenir `hotes` + réseau + diffusion.
 * Plancher fixé à /30 (4 adresses, 2 hôtes) pour les sous-réseaux de services.
 */
export function prefixePourHotes(hotes: number): number {
  const totalNecessaire = hotes + 2;
  const bitsHotes = Math.max(2, Math.ceil(Math.log2(totalNecessaire)));
  return 32 - bitsHotes;
}

/**
 * Décompose un intervalle [debut, finExclusive) en blocs CIDR alignés minimaux.
 */
export function calculerBlocsLibres(debut: number, finExclusive: number): BlocLibre[] {
  const blocs: BlocLibre[] = [];
  let pos = debut;

  while (pos < finExclusive) {
    const restant = finExclusive - pos;
    let taille = 1;

    // On agrandit tant que le bloc reste aligné sur `pos` et tient dans `restant`
    while (taille * 2 <= restant && pos % (taille * 2) === 0) {
      taille *= 2;
    }

    const prefixe = 32 - Math.round(Math.log2(taille));
    const reseauIp = nombreVersIp(pos);
    blocs.push({
      reseau: pos,
      reseauIp,
      prefixe,
      cidr: `${reseauIp}/${prefixe}`,
      taille,
    });
    pos += taille;
  }

  return blocs;
}

export function decouper(cidr: string, besoins: Besoin[]): ResultatVlsm {
  let parent;
  try {
    parent = lireCidr(cidr);
  } catch (err) {
    return {
      ok: false,
      erreur: {
        code: 'CIDR_INVALIDE',
        message: err instanceof Error ? err.message : 'Réseau CIDR invalide',
      },
      sousReseaux: [],
      blocsLibres: [],
      adressesUtilisees: 0,
      adressesDisponibles: 0,
    };
  }

  const totalParent = tailleBloc(parent.prefixe);
  const infosParent = {
    cidr: parent.cidr,
    reseau: parent.reseau,
    prefixe: parent.prefixe,
    totalAdresses: totalParent,
    corrige: parent.corrige,
    adresseSaisieIp: nombreVersIp(parent.adresseSaisie),
  };

  // Vérification des besoins avant tout calcul
  const vlansVus = new Set<number>();
  for (const besoin of besoins) {
    if (besoin.nom.trim().length === 0) {
      return {
        ok: false,
        erreur: {
          code: 'NOM_VIDE',
          message: 'Chaque service doit avoir un nom non vide.',
        },
        reseauParent: infosParent,
        sousReseaux: [],
        blocsLibres: [],
        adressesUtilisees: 0,
        adressesDisponibles: totalParent,
      };
    }
    if (!Number.isInteger(besoin.vlan) || besoin.vlan < 1 || besoin.vlan > 4094) {
      return {
        ok: false,
        erreur: {
          code: 'VLAN_HORS_PLAGE',
          message: `Le VLAN ${besoin.vlan} est hors plage (1 à 4094).`,
          vlan: besoin.vlan,
        },
        reseauParent: infosParent,
        sousReseaux: [],
        blocsLibres: [],
        adressesUtilisees: 0,
        adressesDisponibles: totalParent,
      };
    }
    if (vlansVus.has(besoin.vlan)) {
      return {
        ok: false,
        erreur: {
          code: 'VLAN_DOUBLE',
          message: `Le VLAN ${besoin.vlan} est utilisé plusieurs fois.`,
          vlan: besoin.vlan,
        },
        reseauParent: infosParent,
        sousReseaux: [],
        blocsLibres: [],
        adressesUtilisees: 0,
        adressesDisponibles: totalParent,
      };
    }
    vlansVus.add(besoin.vlan);

    if (!Number.isInteger(besoin.hotes) || besoin.hotes < 1) {
      return {
        ok: false,
        erreur: {
          code: 'HOTES_INVALIDES',
          message: `Le nombre d'hôtes pour "${besoin.nom}" doit être un entier positif.`,
        },
        reseauParent: infosParent,
        sousReseaux: [],
        blocsLibres: [],
        adressesUtilisees: 0,
        adressesDisponibles: totalParent,
      };
    }
  }

  if (besoins.length === 0) {
    return {
      ok: true,
      reseauParent: infosParent,
      sousReseaux: [],
      blocsLibres: calculerBlocsLibres(parent.reseau, parent.reseau + totalParent),
      adressesUtilisees: 0,
      adressesDisponibles: totalParent,
    };
  }

  // Tri décroissant par taille de besoin pour garantir un placement optimal et aligné
  const tries = [...besoins].sort((a, b) => {
    if (b.hotes !== a.hotes) {
      return b.hotes - a.hotes;
    }
    return a.vlan - b.vlan;
  });

  let totalDemande = 0;
  for (const besoin of tries) {
    const pref = prefixePourHotes(besoin.hotes);
    if (pref < 0) {
      return {
        ok: false,
        erreur: {
          code: 'DEBORDEMENT',
          message: `Le besoin "${besoin.nom}" dépasse l'espace IPv4 disponible.`,
          demandees: Number.POSITIVE_INFINITY,
          disponibles: totalParent,
        },
        reseauParent: infosParent,
        sousReseaux: [],
        blocsLibres: [],
        adressesUtilisees: 0,
        adressesDisponibles: totalParent,
      };
    }
    totalDemande += tailleBloc(pref);
  }

  const finParent = parent.reseau + totalParent;
  const sousReseaux: SousReseau[] = [];
  const blocsLibres: BlocLibre[] = [];
  let curseur = parent.reseau;

  for (const besoin of tries) {
    const prefixe = prefixePourHotes(besoin.hotes);
    const taille = tailleBloc(prefixe);

    // Aligne le début du sous-réseau sur un multiple de sa taille
    const reste = curseur % taille;
    const debut = reste === 0 ? curseur : curseur + (taille - reste);

    if (debut > curseur) {
      blocsLibres.push(...calculerBlocsLibres(curseur, debut));
    }

    if (debut + taille > finParent) {
      return {
        ok: false,
        erreur: {
          code: 'DEBORDEMENT',
          message: `Espace insuffisant : ${totalDemande} adresses demandées pour ${totalParent} disponibles.`,
          demandees: totalDemande,
          disponibles: totalParent,
        },
        reseauParent: infosParent,
        sousReseaux: [],
        blocsLibres: [],
        adressesUtilisees: 0,
        adressesDisponibles: totalParent,
      };
    }

    const info = details(`${nombreVersIp(debut)}/${prefixe}`);
    sousReseaux.push({
      id: besoin.id,
      nom: besoin.nom.trim(),
      vlan: besoin.vlan,
      hotesDemandes: besoin.hotes,
      cidr: info.cidr,
      prefixe: info.prefixe,
      reseau: info.reseau,
      reseauIp: info.reseauIp,
      masqueIp: info.masqueIp,
      masqueInverseIp: info.masqueInverseIp,
      premiereIp: info.premiereIp,
      derniereIp: info.derniereIp,
      diffusion: info.diffusion,
      diffusionIp: info.diffusionIp,
      totalAdresses: info.totalAdresses,
      hotesDisponibles: info.nombreHotes,
      tauxOccupation: Math.round((besoin.hotes / info.nombreHotes) * 1000) / 10,
    });

    curseur = debut + taille;
  }

  if (curseur < finParent) {
    blocsLibres.push(...calculerBlocsLibres(curseur, finParent));
  }

  return {
    ok: true,
    reseauParent: infosParent,
    sousReseaux,
    blocsLibres,
    adressesUtilisees: totalDemande,
    adressesDisponibles: totalParent,
  };
}
