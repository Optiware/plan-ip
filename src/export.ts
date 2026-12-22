/**
 * Fonctions pures de génération des sorties :
 * configuration Cisco IOS (routeur router-on-a-stick et commutateur) et export CSV.
 */

import type { SousReseau } from './vlsm';

export function nettoyerNomIos(nom: string): string {
  const sansAccents = nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const propre = sansAccents
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);

  return propre.length > 0 ? propre : 'VLAN';
}

export function genererConfigRouteur(
  sousReseaux: SousReseau[],
  interfacePhysique = 'GigabitEthernet0/0'
): string {
  const tries = [...sousReseaux].sort((a, b) => a.vlan - b.vlan);
  const lignes: string[] = [
    '! Configuration Cisco IOS - Router-on-a-stick',
    'enable',
    'configure terminal',
    '!',
    `interface ${interfacePhysique}`,
    ' no ip address',
    ' no shutdown',
    ' exit',
    '!',
  ];

  for (const sr of tries) {
    const nomIos = nettoyerNomIos(sr.nom);
    lignes.push(
      `interface ${interfacePhysique}.${sr.vlan}`,
      ` description ${nomIos}`,
      ` encapsulation dot1Q ${sr.vlan}`,
      ` ip address ${sr.premiereIp} ${sr.masqueIp}`,
      ' exit',
      '!'
    );
  }

  lignes.push('! Serveur DHCP par VLAN');
  for (const sr of tries) {
    const nomIos = nettoyerNomIos(sr.nom);
    lignes.push(
      `ip dhcp excluded-address ${sr.premiereIp}`,
      `ip dhcp pool VLAN_${sr.vlan}_${nomIos}`,
      ` network ${sr.reseauIp} ${sr.masqueIp}`,
      ` default-router ${sr.premiereIp}`,
      ' exit',
      '!'
    );
  }

  lignes.push('end', 'write memory');
  return lignes.join('\n');
}

export function genererConfigCommutateur(
  sousReseaux: SousReseau[],
  interfaceTrunk = 'GigabitEthernet0/1'
): string {
  const tries = [...sousReseaux].sort((a, b) => a.vlan - b.vlan);
  const listeVlans = tries.map((sr) => sr.vlan).join(',');

  const lignes: string[] = [
    '! Configuration Cisco IOS - Commutateur (VLAN et trunk)',
    'enable',
    'configure terminal',
    '!',
  ];

  for (const sr of tries) {
    const nomIos = nettoyerNomIos(sr.nom);
    lignes.push(`vlan ${sr.vlan}`, ` name ${nomIos}`, ' exit', '!');
  }

  lignes.push(
    `interface ${interfaceTrunk}`,
    ' description Lien_trunk_routeur',
    ' switchport mode trunk',
    ` switchport trunk allowed vlan ${listeVlans || 'none'}`,
    ' no shutdown',
    ' exit',
    '!',
    'end',
    'write memory'
  );

  return lignes.join('\n');
}

export function protegerCelluleCsv(valeur: string): string {
  let texte = String(valeur);
  // Neutralise les formules interprétées par les tableurs (Excel, LibreOffice)
  if (/^[=+\-@\t\r]/.test(texte)) {
    texte = `'${texte}`;
  }
  if (/[;"\n\r]/.test(texte)) {
    return `"${texte.replace(/"/g, '""')}"`;
  }
  return texte;
}

export function genererCsv(sousReseaux: SousReseau[], langue: 'fr' | 'en' = 'fr'): string {
  const entetes =
    langue === 'fr'
      ? [
          'Service',
          'VLAN',
          'Hôtes demandés',
          'Réseau',
          'Préfixe',
          'Masque',
          'Passerelle',
          'Première hôte',
          'Dernière hôte',
          'Diffusion',
          'Capacité hôtes',
          'Occupation (%)',
        ]
      : [
          'Service',
          'VLAN',
          'Requested hosts',
          'Network',
          'Prefix',
          'Mask',
          'Gateway',
          'First host',
          'Last host',
          'Broadcast',
          'Host capacity',
          'Usage (%)',
        ];

  const lignes = [entetes.map(protegerCelluleCsv).join(';')];

  for (const sr of sousReseaux) {
    const cellules = [
      sr.nom,
      String(sr.vlan),
      String(sr.hotesDemandes),
      sr.reseauIp,
      `/${sr.prefixe}`,
      sr.masqueIp,
      sr.premiereIp,
      sr.premiereIp,
      sr.derniereIp,
      sr.diffusionIp,
      String(sr.hotesDisponibles),
      String(sr.tauxOccupation),
    ];
    lignes.push(cellules.map(protegerCelluleCsv).join(';'));
  }

  return lignes.join('\n');
}
