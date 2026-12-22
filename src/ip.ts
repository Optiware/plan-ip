/**
 * Fonctions pures de calcul IPv4 : conversion, masques, analyse CIDR et binaire.
 * Toutes les adresses numériques sont manipulées comme des entiers 32 bits non signés.
 */

export interface CidrParse {
  adresseSaisie: number;
  reseau: number;
  prefixe: number;
  cidr: string;
  corrige: boolean;
}

export interface DetailsReseau {
  cidr: string;
  prefixe: number;
  reseau: number;
  reseauIp: string;
  diffusion: number;
  diffusionIp: string;
  premiere: number;
  premiereIp: string;
  derniere: number;
  derniereIp: string;
  masque: number;
  masqueIp: string;
  masqueInverse: number;
  masqueInverseIp: string;
  totalAdresses: number;
  nombreHotes: number;
  estPrive: boolean;
  corrige: boolean;
  adresseSaisieIp: string;
}

const TAILLE_IPV4 = 4294967296; // 2^32

export function ipVersNombre(ip: string): number {
  const propre = ip.trim();
  if (propre.length === 0 || /\s/.test(propre)) {
    throw new Error(`Adresse IP invalide : "${ip}"`);
  }

  const parties = propre.split('.');
  if (parties.length !== 4) {
    throw new Error(`Adresse IP invalide : "${ip}"`);
  }

  let resultat = 0;
  for (const partie of parties) {
    if (!/^\d+$/.test(partie)) {
      throw new Error(`Octet invalide dans "${ip}"`);
    }
    // Refuse les zéros en tête (ex: 01.2.3.4) pour éviter toute ambiguïté octale
    if (partie.length > 1 && partie.startsWith('0')) {
      throw new Error(`Zéro en tête interdit dans "${ip}"`);
    }
    const valeur = Number(partie);
    if (valeur < 0 || valeur > 255) {
      throw new Error(`Octet hors plage (0-255) dans "${ip}"`);
    }
    resultat = (resultat * 256 + valeur) >>> 0;
  }

  return resultat >>> 0;
}

export function nombreVersIp(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n >= TAILLE_IPV4) {
    throw new Error(`Nombre IPv4 hors plage : ${n}`);
  }
  const nonSigne = n >>> 0;
  return [
    (nonSigne >>> 24) & 255,
    (nonSigne >>> 16) & 255,
    (nonSigne >>> 8) & 255,
    nonSigne & 255,
  ].join('.');
}

export function verifierPrefixe(prefixe: number): void {
  if (!Number.isInteger(prefixe) || prefixe < 0 || prefixe > 32) {
    throw new Error(`Préfixe CIDR invalide : /${prefixe}`);
  }
}

export function masque(prefixe: number): number {
  verifierPrefixe(prefixe);
  // En JS, << 32 équivaut à << 0 : on traite /0 séparément
  if (prefixe === 0) {
    return 0;
  }
  return (0xffffffff << (32 - prefixe)) >>> 0;
}

export function masqueInverse(prefixe: number): number {
  return (~masque(prefixe)) >>> 0;
}

export function tailleBloc(prefixe: number): number {
  verifierPrefixe(prefixe);
  return 2 ** (32 - prefixe);
}

export function lireCidr(texte: string): CidrParse {
  const propre = texte.trim();
  if (propre.length === 0 || /\s/.test(propre)) {
    throw new Error(`Notation CIDR invalide : "${texte}"`);
  }

  const parties = propre.split('/');
  if (parties.length !== 2) {
    throw new Error(`Notation CIDR attendue (ex: 192.168.10.0/24) : "${texte}"`);
  }

  const [partieIp, partiePrefixe] = parties;
  if (!/^\d+$/.test(partiePrefixe) || (partiePrefixe.length > 1 && partiePrefixe.startsWith('0'))) {
    throw new Error(`Préfixe invalide dans "${texte}"`);
  }

  const prefixe = Number(partiePrefixe);
  verifierPrefixe(prefixe);

  const adresseSaisie = ipVersNombre(partieIp);
  const reseau = (adresseSaisie & masque(prefixe)) >>> 0;
  const corrige = reseau !== adresseSaisie;

  return {
    adresseSaisie,
    reseau,
    prefixe,
    cidr: `${nombreVersIp(reseau)}/${prefixe}`,
    corrige,
  };
}

export function estPrive(ip: number | string): boolean {
  const n = typeof ip === 'string' ? ipVersNombre(ip) : ip >>> 0;
  const premierOctet = n >>> 24;
  if (premierOctet === 10) {
    return true;
  }
  // 172.16.0.0/12
  if (((n & 0xfff00000) >>> 0) === 0xac100000) {
    return true;
  }
  // 192.168.0.0/16
  if ((n >>> 16) === 0xc0a8) {
    return true;
  }
  return false;
}

export function details(cidr: string): DetailsReseau {
  const info = lireCidr(cidr);
  const m = masque(info.prefixe);
  const inv = masqueInverse(info.prefixe);
  const diffusion = (info.reseau | inv) >>> 0;
  const totalAdresses = tailleBloc(info.prefixe);

  let premiere: number;
  let derniere: number;
  let nombreHotes: number;

  if (info.prefixe === 32) {
    premiere = info.reseau;
    derniere = info.reseau;
    nombreHotes = 1;
  } else if (info.prefixe === 31) {
    // RFC 3021 : liaison point-à-point, les 2 adresses sont utilisables
    premiere = info.reseau;
    derniere = diffusion;
    nombreHotes = 2;
  } else {
    premiere = (info.reseau + 1) >>> 0;
    derniere = (diffusion - 1) >>> 0;
    nombreHotes = totalAdresses - 2;
  }

  return {
    cidr: info.cidr,
    prefixe: info.prefixe,
    reseau: info.reseau,
    reseauIp: nombreVersIp(info.reseau),
    diffusion,
    diffusionIp: nombreVersIp(diffusion),
    premiere,
    premiereIp: nombreVersIp(premiere),
    derniere,
    derniereIp: nombreVersIp(derniere),
    masque: m,
    masqueIp: nombreVersIp(m),
    masqueInverse: inv,
    masqueInverseIp: nombreVersIp(inv),
    totalAdresses,
    nombreHotes,
    estPrive: estPrive(info.reseau),
    corrige: info.corrige,
    adresseSaisieIp: nombreVersIp(info.adresseSaisie),
  };
}

export function enBinaire(n: number): string {
  const bits = (n >>> 0).toString(2).padStart(32, '0');
  return `${bits.slice(0, 8)}.${bits.slice(8, 16)}.${bits.slice(16, 24)}.${bits.slice(24, 32)}`;
}
