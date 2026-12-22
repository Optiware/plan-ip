import { useEffect, useMemo, useState } from 'react';
import { Calculator, GraduationCap, Network, Terminal } from 'lucide-react';
import { decouper, type Besoin } from './vlsm';
import { TEXTES, type Langue } from './textes';
import { OngletPlan } from './composants/OngletPlan';
import { OngletConfiguration } from './composants/OngletConfiguration';
import { OngletCalculatrice } from './composants/OngletCalculatrice';
import { OngletEntrainement } from './composants/OngletEntrainement';

type OngletActif = 'plan' | 'config' | 'calculatrice' | 'entrainement';

const CLE_LANGUE = 'plan-ip.langue';
const CLE_PLAN = 'plan-ip.plan';

const CIDR_EXEMPLE = '192.168.10.0/24';
const BESOINS_EXEMPLE: Besoin[] = [
  { id: 'srv-1', nom: 'Utilisateurs', vlan: 10, hotes: 60 },
  { id: 'srv-2', nom: 'Wi-Fi', vlan: 20, hotes: 50 },
  { id: 'srv-3', nom: 'Serveurs', vlan: 30, hotes: 25 },
  { id: 'srv-4', nom: 'Administration', vlan: 99, hotes: 10 },
];

function lireLangueInitiale(): Langue {
  try {
    const valeur = localStorage.getItem(CLE_LANGUE);
    return valeur === 'en' ? 'en' : 'fr';
  } catch {
    return 'fr';
  }
}

function lirePlanInitial(): { cidr: string; besoins: Besoin[] } {
  try {
    const brut = localStorage.getItem(CLE_PLAN);
    if (!brut) {
      return { cidr: CIDR_EXEMPLE, besoins: BESOINS_EXEMPLE };
    }
    const donnees = JSON.parse(brut) as { cidr?: unknown; besoins?: unknown };
    if (typeof donnees.cidr === 'string' && Array.isArray(donnees.besoins)) {
      const besoinsValides = donnees.besoins.filter(
        (b): b is Besoin =>
          typeof b === 'object' &&
          b !== null &&
          typeof (b as Besoin).id === 'string' &&
          typeof (b as Besoin).nom === 'string' &&
          typeof (b as Besoin).vlan === 'number' &&
          typeof (b as Besoin).hotes === 'number'
      );
      return { cidr: donnees.cidr, besoins: besoinsValides };
    }
  } catch {
    // Ignore les données corrompues dans localStorage
  }
  return { cidr: CIDR_EXEMPLE, besoins: BESOINS_EXEMPLE };
}

export function App() {
  const [langue, setLangue] = useState<Langue>(lireLangueInitiale);
  const [onglet, setOnglet] = useState<OngletActif>('plan');
  const [planInitial] = useState(lirePlanInitial);
  const [cidrDepart, setCidrDepart] = useState(planInitial.cidr);
  const [besoins, setBesoins] = useState<Besoin[]>(planInitial.besoins);

  useEffect(() => {
    document.documentElement.lang = langue;
    try {
      localStorage.setItem(CLE_LANGUE, langue);
    } catch {
      // Stockage local indisponible
    }
  }, [langue]);

  useEffect(() => {
    try {
      localStorage.setItem(CLE_PLAN, JSON.stringify({ cidr: cidrDepart, besoins }));
    } catch {
      // Stockage local indisponible
    }
  }, [cidrDepart, besoins]);

  const resultat = useMemo(() => decouper(cidrDepart, besoins), [cidrDepart, besoins]);
  const t = TEXTES[langue];

  function ajouterBesoin() {
    const vlansUtilises = new Set(besoins.map((b) => b.vlan));
    let prochainVlan = 10;
    while (vlansUtilises.has(prochainVlan) && prochainVlan < 4094) {
      prochainVlan += 10;
    }
    if (vlansUtilises.has(prochainVlan)) {
      prochainVlan = 1;
      while (vlansUtilises.has(prochainVlan) && prochainVlan < 4094) {
        prochainVlan += 1;
      }
    }

    setBesoins((prev) => [
      ...prev,
      {
        id: `srv-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        nom: `Service ${prev.length + 1}`,
        vlan: prochainVlan,
        hotes: 10,
      },
    ]);
  }

  function modifierBesoin(id: string, champ: 'nom' | 'vlan' | 'hotes', valeur: string) {
    setBesoins((prev) =>
      prev.map((b) => {
        if (b.id !== id) {
          return b;
        }
        if (champ === 'nom') {
          return { ...b, nom: valeur };
        }
        const nombre = valeur === '' ? Number.NaN : Number(valeur);
        return { ...b, [champ]: nombre };
      })
    );
  }

  function supprimerBesoin(id: string) {
    setBesoins((prev) => prev.filter((b) => b.id !== id));
  }

  function reinitialiserExemple() {
    setCidrDepart(CIDR_EXEMPLE);
    setBesoins(BESOINS_EXEMPLE);
  }

  return (
    <div className="page">
      <header className="entete">
        <div className="marque">
          <h1>plan-ip</h1>
          <p>{t.sousTitre}</p>
        </div>

        <div className="actions-entete">
          <div className="pilule-langue" role="group" aria-label="Langue">
            <button
              type="button"
              className={langue === 'fr' ? 'actif' : ''}
              aria-pressed={langue === 'fr'}
              onClick={() => setLangue('fr')}
            >
              FR
            </button>
            <button
              type="button"
              className={langue === 'en' ? 'actif' : ''}
              aria-pressed={langue === 'en'}
              onClick={() => setLangue('en')}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <nav className="barre-onglets" aria-label="Navigation">
        <button
          type="button"
          className={`onglet${onglet === 'plan' ? ' actif' : ''}`}
          aria-current={onglet === 'plan' ? 'page' : undefined}
          onClick={() => setOnglet('plan')}
        >
          <Network size={16} aria-hidden="true" />
          {t.onglets.plan}
        </button>
        <button
          type="button"
          className={`onglet${onglet === 'config' ? ' actif' : ''}`}
          aria-current={onglet === 'config' ? 'page' : undefined}
          onClick={() => setOnglet('config')}
        >
          <Terminal size={16} aria-hidden="true" />
          {t.onglets.config}
        </button>
        <button
          type="button"
          className={`onglet${onglet === 'calculatrice' ? ' actif' : ''}`}
          aria-current={onglet === 'calculatrice' ? 'page' : undefined}
          onClick={() => setOnglet('calculatrice')}
        >
          <Calculator size={16} aria-hidden="true" />
          {t.onglets.calculatrice}
        </button>
        <button
          type="button"
          className={`onglet${onglet === 'entrainement' ? ' actif' : ''}`}
          aria-current={onglet === 'entrainement' ? 'page' : undefined}
          onClick={() => setOnglet('entrainement')}
        >
          <GraduationCap size={16} aria-hidden="true" />
          {t.onglets.entrainement}
        </button>
      </nav>

      <main>
        {onglet === 'plan' && (
          <OngletPlan
            cidrDepart={cidrDepart}
            onChangerCidr={setCidrDepart}
            besoins={besoins}
            onAjouterBesoin={ajouterBesoin}
            onModifierBesoin={modifierBesoin}
            onSupprimerBesoin={supprimerBesoin}
            onReinitialiser={reinitialiserExemple}
            resultat={resultat}
            textes={t.plan}
          />
        )}

        {onglet === 'config' && (
          <OngletConfiguration resultat={resultat} langue={langue} textes={t.config} />
        )}

        {onglet === 'calculatrice' && <OngletCalculatrice textes={t.calculatrice} />}

        {onglet === 'entrainement' && <OngletEntrainement textes={t.entrainement} />}
      </main>
    </div>
  );
}
