import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { genererConfigCommutateur, genererConfigRouteur, genererCsv } from '../export';
import type { Langue, Textes } from '../textes';
import type { ResultatVlsm } from '../vlsm';

interface OngletConfigurationProps {
  resultat: ResultatVlsm;
  langue: Langue;
  textes: Textes['config'];
}

function telechargerFichier(nomFichier: string, contenu: string, typeMime: string): void {
  const blob = new Blob([contenu], { type: typeMime });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nomFichier;
  lien.click();
  URL.revokeObjectURL(url);
}

export function OngletConfiguration({ resultat, langue, textes }: OngletConfigurationProps) {
  const [interfaceRouteur, setInterfaceRouteur] = useState('GigabitEthernet0/0');
  const [interfaceTrunk, setInterfaceTrunk] = useState('GigabitEthernet0/1');
  const [copieActive, setCopieActive] = useState<string | null>(null);

  if (!resultat.ok || resultat.sousReseaux.length === 0) {
    return (
      <div className="alerte-boite" role="alert">
        {textes.aucunPlan}
      </div>
    );
  }

  const configRouteur = genererConfigRouteur(resultat.sousReseaux, interfaceRouteur.trim() || 'GigabitEthernet0/0');
  const configCommutateur = genererConfigCommutateur(
    resultat.sousReseaux,
    interfaceTrunk.trim() || 'GigabitEthernet0/1'
  );
  const contenuCsv = genererCsv(resultat.sousReseaux, langue);

  async function copierTexte(cle: string, contenu: string) {
    try {
      await navigator.clipboard.writeText(contenu);
      setCopieActive(cle);
      window.setTimeout(() => setCopieActive((courant) => (courant === cle ? null : courant)), 1800);
    } catch {
      // Presse-papiers indisponible dans certains contextes non sécurisés
    }
  }

  return (
    <div className="grille-bento">
      <section className="carte col-6">
        <div className="entete-carte">
          <h2 className="titre-section">{textes.routeurTitre}</h2>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button type="button" className="bouton" onClick={() => copierTexte('routeur', configRouteur)}>
              {copieActive === 'routeur' ? <Check size={14} /> : <Copy size={14} />}
              {copieActive === 'routeur' ? textes.copieOk : textes.copier}
            </button>
            <button
              type="button"
              className="bouton primaire"
              onClick={() => telechargerFichier('routeur-cisco.txt', configRouteur, 'text/plain;charset=utf-8')}
            >
              <Download size={14} />
              {textes.telecharger}
            </button>
          </div>
        </div>

        <div className="champ-groupe" style={{ marginBottom: '0.75rem', maxWidth: '260px' }}>
          <label htmlFor="iface-routeur">{textes.interfaceRouteur}</label>
          <input
            id="iface-routeur"
            className="champ"
            type="text"
            value={interfaceRouteur}
            onChange={(e) => setInterfaceRouteur(e.target.value)}
          />
        </div>

        <pre className="zone-code">{configRouteur}</pre>
      </section>

      <section className="carte col-6 accent-vert">
        <div className="entete-carte">
          <h2 className="titre-section">{textes.commutateurTitre}</h2>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button
              type="button"
              className="bouton"
              onClick={() => copierTexte('commutateur', configCommutateur)}
            >
              {copieActive === 'commutateur' ? <Check size={14} /> : <Copy size={14} />}
              {copieActive === 'commutateur' ? textes.copieOk : textes.copier}
            </button>
            <button
              type="button"
              className="bouton primaire"
              onClick={() =>
                telechargerFichier('commutateur-cisco.txt', configCommutateur, 'text/plain;charset=utf-8')
              }
            >
              <Download size={14} />
              {textes.telecharger}
            </button>
          </div>
        </div>

        <div className="champ-groupe" style={{ marginBottom: '0.75rem', maxWidth: '260px' }}>
          <label htmlFor="iface-trunk">{textes.interfaceTrunk}</label>
          <input
            id="iface-trunk"
            className="champ"
            type="text"
            value={interfaceTrunk}
            onChange={(e) => setInterfaceTrunk(e.target.value)}
          />
        </div>

        <pre className="zone-code">{configCommutateur}</pre>
      </section>

      <section className="carte col-12 accent-jaune">
        <div className="entete-carte">
          <h2 className="titre-section">{textes.csvTitre}</h2>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button type="button" className="bouton" onClick={() => copierTexte('csv', contenuCsv)}>
              {copieActive === 'csv' ? <Check size={14} /> : <Copy size={14} />}
              {copieActive === 'csv' ? textes.copieOk : textes.copier}
            </button>
            <button
              type="button"
              className="bouton primaire"
              onClick={() => telechargerFichier('plan-ip.csv', contenuCsv, 'text/csv;charset=utf-8')}
            >
              <Download size={14} />
              {textes.telecharger}
            </button>
          </div>
        </div>

        <pre className="zone-code">{contenuCsv}</pre>
      </section>
    </div>
  );
}
