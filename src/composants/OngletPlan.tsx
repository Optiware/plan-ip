import { AlertTriangle, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { estPrive } from '../ip';
import type { Besoin, ResultatVlsm } from '../vlsm';
import type { Textes } from '../textes';
import { CarteAdresses } from './CarteAdresses';

interface OngletPlanProps {
  cidrDepart: string;
  onChangerCidr: (valeur: string) => void;
  besoins: Besoin[];
  onAjouterBesoin: () => void;
  onModifierBesoin: (id: string, champ: 'nom' | 'vlan' | 'hotes', valeur: string) => void;
  onSupprimerBesoin: (id: string) => void;
  onReinitialiser: () => void;
  resultat: ResultatVlsm;
  textes: Textes['plan'];
}

function formaterErreur(resultat: ResultatVlsm, textes: Textes['plan']): string {
  const err = resultat.erreur;
  if (!err) {
    return '';
  }
  switch (err.code) {
    case 'CIDR_INVALIDE':
      return textes.erreurCidr;
    case 'NOM_VIDE':
      return textes.erreurNomVide;
    case 'VLAN_HORS_PLAGE':
      return textes.erreurVlanPlage;
    case 'VLAN_DOUBLE':
      return `${textes.erreurVlanDouble} : ${err.vlan}`;
    case 'HOTES_INVALIDES':
      return textes.erreurHotes;
    case 'DEBORDEMENT':
      return `${textes.erreurDebordement} (${err.demandees} / ${err.disponibles}).`;
  }
}

export function OngletPlan({
  cidrDepart,
  onChangerCidr,
  besoins,
  onAjouterBesoin,
  onModifierBesoin,
  onSupprimerBesoin,
  onReinitialiser,
  resultat,
  textes,
}: OngletPlanProps) {
  const pourcentageGlobal =
    resultat.adressesDisponibles > 0
      ? Math.min(100, Math.round((resultat.adressesUtilisees / resultat.adressesDisponibles) * 1000) / 10)
      : 0;

  const classeBarreGlobale =
    pourcentageGlobal >= 90 ? 'magenta' : pourcentageGlobal >= 70 ? 'jaune' : 'vert';

  return (
    <div className="grille-bento">
      <section className="carte col-4">
        <h2 className="titre-section">{textes.reseauDepart}</h2>
        <div className="champ-groupe">
          <label htmlFor="champ-cidr-depart">CIDR IPv4</label>
          <input
            id="champ-cidr-depart"
            className="champ"
            type="text"
            value={cidrDepart}
            placeholder={textes.placeholderCidr}
            onChange={(e) => onChangerCidr(e.target.value)}
            spellCheck={false}
          />
        </div>

        {resultat.reseauParent && (
          <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            <span className="badge info">{resultat.reseauParent.cidr}</span>
            <span className={`badge ${estPrive(resultat.reseauParent.reseau) ? 'ok' : 'attention'}`}>
              {estPrive(resultat.reseauParent.reseau) ? textes.prive : textes.public}
            </span>
          </div>
        )}

        {resultat.reseauParent?.corrige && (
          <div className="info-boite">
            {textes.corrigeNotice} : {resultat.reseauParent.adresseSaisieIp} -&gt;{' '}
            {resultat.reseauParent.cidr}
          </div>
        )}

        {resultat.ok && resultat.reseauParent && (
          <div style={{ marginTop: '1.15rem' }}>
            <div className="titre-section" style={{ marginBottom: '0.35rem' }}>
              <span>{textes.resumeTitre}</span>
              <span>{pourcentageGlobal}%</span>
            </div>
            <div className="chiffre-cle">
              {resultat.adressesUtilisees}{' '}
              <span className="meta-mono">
                / {resultat.adressesDisponibles} {textes.disponibles}
              </span>
            </div>
            <div className="barre-progression">
              <div
                className={`barre-progression-remplissage ${classeBarreGlobale}`}
                style={{ width: `${pourcentageGlobal}%` }}
              />
            </div>
          </div>
        )}
      </section>

      <section className="carte col-8 accent-vert">
        <div className="entete-carte">
          <h2 className="titre-section">{textes.besoinsTitre}</h2>
          <button type="button" className="bouton" onClick={onReinitialiser}>
            <RotateCcw size={14} aria-hidden="true" />
            {textes.reinitialiser}
          </button>
        </div>

        <div className="liste-besoins">
          {besoins.map((besoin, index) => (
            <div key={besoin.id} className="ligne-besoin">
              <div className="champ-groupe champ-service">
                <label htmlFor={`nom-${besoin.id}`}>
                  {index === 0 ? textes.service : `${textes.service} ${index + 1}`}
                </label>
                <input
                  id={`nom-${besoin.id}`}
                  className="champ texte-normal"
                  type="text"
                  value={besoin.nom}
                  onChange={(e) => onModifierBesoin(besoin.id, 'nom', e.target.value)}
                />
              </div>

              <div className="champ-groupe">
                <label htmlFor={`vlan-${besoin.id}`}>{textes.vlan}</label>
                <input
                  id={`vlan-${besoin.id}`}
                  className="champ"
                  type="number"
                  min={1}
                  max={4094}
                  value={Number.isNaN(besoin.vlan) ? '' : besoin.vlan}
                  onChange={(e) => onModifierBesoin(besoin.id, 'vlan', e.target.value)}
                />
              </div>

              <div className="champ-groupe">
                <label htmlFor={`hotes-${besoin.id}`}>{textes.hotes}</label>
                <input
                  id={`hotes-${besoin.id}`}
                  className="champ"
                  type="number"
                  min={1}
                  value={Number.isNaN(besoin.hotes) ? '' : besoin.hotes}
                  onChange={(e) => onModifierBesoin(besoin.id, 'hotes', e.target.value)}
                />
              </div>

              <button
                type="button"
                className="bouton danger"
                aria-label={`${textes.supprimer} ${besoin.nom || index + 1}`}
                onClick={() => onSupprimerBesoin(besoin.id)}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <div className="barre-actions">
          <button type="button" className="bouton primaire" onClick={onAjouterBesoin}>
            <Plus size={15} aria-hidden="true" />
            {textes.ajouterService}
          </button>
        </div>
      </section>

      {!resultat.ok && (
        <div className="col-12 alerte-boite" role="alert">
          <AlertTriangle size={18} aria-hidden="true" />
          <span>{formaterErreur(resultat, textes)}</span>
        </div>
      )}

      {resultat.ok && resultat.reseauParent && (
        <>
          <CarteAdresses
            sousReseaux={resultat.sousReseaux}
            blocsLibres={resultat.blocsLibres}
            totalAdresses={resultat.adressesDisponibles}
            textes={textes}
          />

          <section className="carte col-12">
            <h2 className="titre-section">{textes.tableauTitre}</h2>
            {resultat.sousReseaux.length === 0 ? (
              <p className="meta-mono">{textes.aucunBesoin}</p>
            ) : (
              <div className="conteneur-tableau">
                <table>
                  <thead>
                    <tr>
                      <th>{textes.colService}</th>
                      <th>{textes.colVlan}</th>
                      <th>{textes.colDemande}</th>
                      <th>{textes.colReseau}</th>
                      <th>{textes.colMasque}</th>
                      <th>{textes.colPlage}</th>
                      <th>{textes.colDiffusion}</th>
                      <th>{textes.colOccupation}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultat.sousReseaux.map((sr) => {
                      const couleur =
                        sr.tauxOccupation >= 85
                          ? 'magenta'
                          : sr.tauxOccupation >= 60
                            ? 'jaune'
                            : 'vert';
                      return (
                        <tr key={sr.id}>
                          <td>
                            <strong>{sr.nom}</strong>
                          </td>
                          <td className="mono">
                            <span className="badge info">VLAN {sr.vlan}</span>
                          </td>
                          <td className="mono">
                            {sr.hotesDemandes} / {sr.hotesDisponibles}
                          </td>
                          <td className="mono">{sr.cidr}</td>
                          <td className="mono">{sr.masqueIp}</td>
                          <td className="mono">
                            {sr.premiereIp} - {sr.derniereIp}
                          </td>
                          <td className="mono">{sr.diffusionIp}</td>
                          <td className="cellule-occupation">
                            <div className="meta-mono">{sr.tauxOccupation}%</div>
                            <div className="barre-progression">
                              <div
                                className={`barre-progression-remplissage ${couleur}`}
                                style={{ width: `${Math.min(100, sr.tauxOccupation)}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="carte col-12 accent-jaune">
            <h2 className="titre-section">{textes.blocsLibresTitre}</h2>
            {resultat.blocsLibres.length === 0 ? (
              <p className="meta-mono" style={{ margin: 0 }}>
                {textes.aucunBlocLibre}
              </p>
            ) : (
              <div className="liste-blocs-libres">
                {resultat.blocsLibres.map((bloc) => (
                  <span key={bloc.cidr} className="badge attention">
                    {bloc.cidr} ({bloc.taille} IP)
                  </span>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
