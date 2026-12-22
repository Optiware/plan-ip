# plan-ip

Découper un réseau IPv4 en sous-réseaux (VLSM) et générer la configuration Cisco IOS correspondante.<br>
Split an IPv4 network into subnets (VLSM) and generate the matching Cisco IOS configuration.

![Aperçu de plan-ip](docs/captures/apercu.png)

<details>
<summary><b>🇫🇷 Français</b> (cliquer pour ouvrir)</summary>

<br>

### But
plan-ip aide à préparer un plan d'adressage IPv4 en VLSM (Variable Length Subnet Mask) pour un réseau segmenté en VLAN, puis à produire directement la configuration router-on-a-stick et commutateur.

### Fonctionnalités
- Découpage VLSM instantané à partir d'un réseau CIDR et d'une liste de besoins (service, VLAN, nombre d'hôtes).
- Carte proportionnelle des adresses affichant chaque sous-réseau et les blocs libres restants en CIDR.
- Tableau des sous-réseaux avec adresse réseau, masque, plage d'hôtes, diffusion et taux d'occupation.
- Génération de la configuration Cisco IOS (sous-interfaces dot1Q, passerelles, pools DHCP), des VLAN du commutateur et export CSV.
- Calculatrice IPv4 avec représentation binaire séparant la partie réseau et la partie hôte.
- Mode entraînement avec exercices VLSM tirés au hasard et correction ligne par ligne.
- Interface FR/EN et sauvegarde locale dans `localStorage`.

### Comment le calcul marche
1. L'adresse saisie est ramenée à son adresse réseau grâce au masque du préfixe.
2. Les besoins sont triés du plus grand nombre d'hôtes au plus petit.
3. Pour chaque besoin, on choisit la plus petite puissance de 2 supérieure ou égale à `hôtes + 2` (adresse réseau et diffusion), avec `/30` au minimum.
4. Chaque sous-réseau est aligné sur un multiple de sa taille.
5. L'espace inutilisé à la fin du réseau est découpé en blocs CIDR libres minimaux.

### Technologies
- React 19, TypeScript strict, Vite 8
- CSS simple sans framework
- Polices Inter et JetBrains Mono via `@fontsource`
- Icônes `lucide-react`
- Tests unitaires avec Vitest

### Lancer le projet
```bash
npm install
npm run dev
```

### Tests et build
```bash
npm test
npm run build
```

### Structure
```text
src/
  ip.ts                Fonctions pures IPv4 (conversion, masque, CIDR, binaire)
  vlsm.ts              Algorithme de découpage VLSM et blocs libres
  export.ts            Génération Cisco IOS (routeur, commutateur) et CSV
  entrainement.ts      Génération et correction des exercices VLSM
  textes.ts            Textes FR/EN
  composants/          Composants de l'interface (plan, carte, config, calculatrice, entraînement)
  __tests__/           Tests unitaires Vitest
```

</details>

<details>
<summary><b>🇬🇧 English</b> (click to open)</summary>

<br>

### Purpose
plan-ip helps build an IPv4 VLSM (Variable Length Subnet Mask) addressing plan for a VLAN-segmented network and outputs the matching router-on-a-stick and switch configuration.

### Features
- Instant VLSM subnetting from a base CIDR network and a list of requirements (service, VLAN, host count).
- Proportional address map displaying each subnet and remaining free CIDR blocks.
- Subnet table with network address, mask, host range, broadcast, and utilization rate.
- Cisco IOS configuration output (dot1Q sub-interfaces, gateways, DHCP pools), switch VLAN setup, and CSV export.
- IPv4 calculator with binary breakdown showing network bits and host bits in two colors.
- Practice mode with randomized VLSM exercises and line-by-line grading.
- FR/EN interface with local persistence in `localStorage`.

### How the calculation works
1. The input address is normalized to its network address using the prefix mask.
2. Requirements are sorted from the largest host count to the smallest.
3. For each requirement, the smallest power of 2 greater than or equal to `hosts + 2` (network and broadcast) is picked, with `/30` as the minimum block size.
4. Each subnet is aligned to a multiple of its own size.
5. Remaining unused space is split into minimal aligned free CIDR blocks.

### Technologies
- React 19, strict TypeScript, Vite 8
- Plain CSS without a CSS framework
- Inter and JetBrains Mono fonts via `@fontsource`
- `lucide-react` icons
- Unit tests with Vitest

### Run locally
```bash
npm install
npm run dev
```

### Tests and build
```bash
npm test
npm run build
```

### Structure
```text
src/
  ip.ts                Pure IPv4 helpers (conversion, masks, CIDR, binary)
  vlsm.ts              VLSM allocation algorithm and free CIDR blocks
  export.ts            Cisco IOS (router, switch) and CSV generators
  entrainement.ts      Practice exercise generator and grader
  textes.ts            FR/EN strings
  composants/          UI components (plan, map, config, calculator, practice)
  __tests__/           Vitest unit tests
```

</details>

Alexis Renazé – [github.com/Optiware](https://github.com/Optiware)
