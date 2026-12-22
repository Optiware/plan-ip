export type Langue = 'fr' | 'en';

export interface Textes {
  sousTitre: string;
  onglets: {
    plan: string;
    config: string;
    calculatrice: string;
    entrainement: string;
  };
  plan: {
    reseauDepart: string;
    placeholderCidr: string;
    corrigeNotice: string;
    besoinsTitre: string;
    ajouterService: string;
    reinitialiser: string;
    service: string;
    vlan: string;
    hotes: string;
    supprimer: string;
    resumeTitre: string;
    utilisees: string;
    disponibles: string;
    blocsLibresTitre: string;
    aucunBlocLibre: string;
    carteTitre: string;
    carteLegendeLibre: string;
    carteAide: string;
    tableauTitre: string;
    colService: string;
    colVlan: string;
    colDemande: string;
    colReseau: string;
    colMasque: string;
    colPlage: string;
    colDiffusion: string;
    colOccupation: string;
    aucunBesoin: string;
    erreurCidr: string;
    erreurNomVide: string;
    erreurVlanPlage: string;
    erreurVlanDouble: string;
    erreurHotes: string;
    erreurDebordement: string;
    prive: string;
    public: string;
  };
  config: {
    routeurTitre: string;
    commutateurTitre: string;
    csvTitre: string;
    interfaceRouteur: string;
    interfaceTrunk: string;
    copier: string;
    copieOk: string;
    telecharger: string;
    aucunPlan: string;
  };
  calculatrice: {
    titre: string;
    champCidr: string;
    corrigeInfo: string;
    reseau: string;
    masque: string;
    masqueInverse: string;
    premiere: string;
    derniere: string;
    diffusion: string;
    totalAdresses: string;
    hotesUtilisables: string;
    portee: string;
    prive: string;
    public: string;
    binaireTitre: string;
    partieReseau: string;
    partieHote: string;
    adresseSaisie: string;
    erreur: string;
  };
  entrainement: {
    titre: string;
    consigne: string;
    reseauImpose: string;
    nouvelExercice: string;
    verifier: string;
    afficherSolution: string;
    colService: string;
    colHotes: string;
    colReseauSaisi: string;
    colPrefixeSaisi: string;
    colStatut: string;
    score: string;
    correct: string;
    incorrect: string;
    attendu: string;
  };
}

export const TEXTES: Record<Langue, Textes> = {
  fr: {
    sousTitre: 'Découpage VLSM IPv4 et configuration Cisco IOS',
    onglets: {
      plan: 'Plan VLSM',
      config: 'Configuration',
      calculatrice: 'Calculatrice',
      entrainement: 'Entraînement',
    },
    plan: {
      reseauDepart: 'Réseau de départ (CIDR)',
      placeholderCidr: '192.168.10.0/24',
      corrigeNotice: 'Adresse ramenée au réseau',
      besoinsTitre: 'Besoins par service',
      ajouterService: 'Ajouter un service',
      reinitialiser: 'Exemple par défaut',
      service: 'Service',
      vlan: 'VLAN',
      hotes: 'Hôtes',
      supprimer: 'Supprimer',
      resumeTitre: 'Occupation du réseau',
      utilisees: 'adresses allouées',
      disponibles: 'disponibles',
      blocsLibresTitre: 'Blocs libres restants (CIDR)',
      aucunBlocLibre: 'Réseau entièrement occupé (aucun bloc libre).',
      carteTitre: 'Carte proportionnelle des adresses',
      carteLegendeLibre: 'Libre',
      carteAide: 'Survolez ou sélectionnez un segment pour afficher son détail.',
      tableauTitre: 'Sous-réseaux alloués',
      colService: 'Service',
      colVlan: 'VLAN',
      colDemande: 'Demandé / Cap.',
      colReseau: 'Réseau',
      colMasque: 'Masque',
      colPlage: 'Plage hôtes',
      colDiffusion: 'Diffusion',
      colOccupation: 'Occupation',
      aucunBesoin: 'Ajoutez au moins un service pour lancer le découpage.',
      erreurCidr: 'Réseau CIDR invalide (ex: 192.168.10.0/24).',
      erreurNomVide: 'Chaque service doit avoir un nom.',
      erreurVlanPlage: 'Un VLAN doit être un entier compris entre 1 et 4094.',
      erreurVlanDouble: 'VLAN en double',
      erreurHotes: 'Le nombre d’hôtes doit être un entier supérieur ou égal à 1.',
      erreurDebordement: 'Le plan ne rentre pas dans le réseau',
      prive: 'Privé RFC 1918',
      public: 'Public',
    },
    config: {
      routeurTitre: 'Cisco IOS — Routeur (router-on-a-stick + DHCP)',
      commutateurTitre: 'Cisco IOS — Commutateur (VLAN + trunk)',
      csvTitre: 'Export CSV (séparateur point-virgule)',
      interfaceRouteur: 'Interface routeur',
      interfaceTrunk: 'Interface trunk',
      copier: 'Copier',
      copieOk: 'Copié',
      telecharger: 'Télécharger',
      aucunPlan: 'Corrigez le plan VLSM pour générer les configurations.',
    },
    calculatrice: {
      titre: 'Calculatrice IPv4 / CIDR',
      champCidr: 'Adresse ou réseau CIDR',
      corrigeInfo: 'Adresse hôte détectée, ramenée au réseau',
      reseau: 'Adresse réseau',
      masque: 'Masque de sous-réseau',
      masqueInverse: 'Masque générique (wildcard)',
      premiere: 'Première adresse hôte',
      derniere: 'Dernière adresse hôte',
      diffusion: 'Adresse de diffusion',
      totalAdresses: 'Total d’adresses',
      hotesUtilisables: 'Hôtes utilisables',
      portee: 'Portée',
      prive: 'Privé RFC 1918',
      public: 'Public',
      binaireTitre: 'Représentation binaire (32 bits)',
      partieReseau: 'Partie réseau',
      partieHote: 'Partie hôte',
      adresseSaisie: 'Adresse saisie',
      erreur: 'Format CIDR invalide (exemple : 192.168.10.42/26).',
    },
    entrainement: {
      titre: 'Exercice VLSM',
      consigne:
        'Découpez le réseau du plus grand besoin au plus petit (/30 minimum), puis saisissez l’adresse réseau et le préfixe de chaque service.',
      reseauImpose: 'Réseau à découper',
      nouvelExercice: 'Nouvel exercice',
      verifier: 'Vérifier mes réponses',
      afficherSolution: 'Afficher la solution',
      colService: 'Service (trié)',
      colHotes: 'Hôtes',
      colReseauSaisi: 'Adresse réseau',
      colPrefixeSaisi: 'Préfixe',
      colStatut: 'Résultat',
      score: 'Score',
      correct: 'Correct',
      incorrect: 'À corriger',
      attendu: 'Réponse possible',
    },
  },
  en: {
    sousTitre: 'IPv4 VLSM Subnetting & Cisco IOS Configuration',
    onglets: {
      plan: 'VLSM Plan',
      config: 'Configuration',
      calculatrice: 'Calculator',
      entrainement: 'Practice',
    },
    plan: {
      reseauDepart: 'Base network (CIDR)',
      placeholderCidr: '192.168.10.0/24',
      corrigeNotice: 'Normalized to network address',
      besoinsTitre: 'Service requirements',
      ajouterService: 'Add service',
      reinitialiser: 'Default example',
      service: 'Service',
      vlan: 'VLAN',
      hotes: 'Hosts',
      supprimer: 'Remove',
      resumeTitre: 'Address space usage',
      utilisees: 'addresses allocated',
      disponibles: 'available',
      blocsLibresTitre: 'Remaining free blocks (CIDR)',
      aucunBlocLibre: 'Network is completely full (no free blocks).',
      carteTitre: 'Proportional address map',
      carteLegendeLibre: 'Free',
      carteAide: 'Hover or focus a segment to inspect its details.',
      tableauTitre: 'Allocated subnets',
      colService: 'Service',
      colVlan: 'VLAN',
      colDemande: 'Req. / Cap.',
      colReseau: 'Network',
      colMasque: 'Mask',
      colPlage: 'Host range',
      colDiffusion: 'Broadcast',
      colOccupation: 'Usage',
      aucunBesoin: 'Add at least one service to compute the VLSM plan.',
      erreurCidr: 'Invalid CIDR network (e.g. 192.168.10.0/24).',
      erreurNomVide: 'Every service must have a name.',
      erreurVlanPlage: 'VLAN must be an integer between 1 and 4094.',
      erreurVlanDouble: 'Duplicate VLAN',
      erreurHotes: 'Host count must be an integer of at least 1.',
      erreurDebordement: 'Plan does not fit in the base network',
      prive: 'Private RFC 1918',
      public: 'Public',
    },
    config: {
      routeurTitre: 'Cisco IOS — Router (router-on-a-stick + DHCP)',
      commutateurTitre: 'Cisco IOS — Switch (VLAN + trunk)',
      csvTitre: 'CSV export (semicolon separator)',
      interfaceRouteur: 'Router interface',
      interfaceTrunk: 'Trunk interface',
      copier: 'Copy',
      copieOk: 'Copied',
      telecharger: 'Download',
      aucunPlan: 'Fix the VLSM plan to generate configurations.',
    },
    calculatrice: {
      titre: 'IPv4 / CIDR Calculator',
      champCidr: 'IP address or CIDR network',
      corrigeInfo: 'Host address detected, normalized to network',
      reseau: 'Network address',
      masque: 'Subnet mask',
      masqueInverse: 'Wildcard mask',
      premiere: 'First host address',
      derniere: 'Last host address',
      diffusion: 'Broadcast address',
      totalAdresses: 'Total addresses',
      hotesUtilisables: 'Usable hosts',
      portee: 'Scope',
      prive: 'Private RFC 1918',
      public: 'Public',
      binaireTitre: 'Binary representation (32 bits)',
      partieReseau: 'Network bits',
      partieHote: 'Host bits',
      adresseSaisie: 'Input address',
      erreur: 'Invalid CIDR format (example: 192.168.10.42/26).',
    },
    entrainement: {
      titre: 'VLSM Practice',
      consigne:
        'Split the network from largest requirement to smallest (/30 minimum), then enter the network address and prefix for each service.',
      reseauImpose: 'Network to subnet',
      nouvelExercice: 'New exercise',
      verifier: 'Check answers',
      afficherSolution: 'Show solution',
      colService: 'Service (sorted)',
      colHotes: 'Hosts',
      colReseauSaisi: 'Network address',
      colPrefixeSaisi: 'Prefix',
      colStatut: 'Status',
      score: 'Score',
      correct: 'Correct',
      incorrect: 'Check again',
      attendu: 'Possible answer',
    },
  },
};
