import { useState } from 'react';
import { CheckCircle2, Eye, RefreshCw } from 'lucide-react';
import {
  corrigerExercice,
  genererExercice,
  type CorrectionLigne,
  type ExerciceVlsm,
  type ReponseLigne,
} from '../entrainement';
import type { Textes } from '../textes';

interface OngletEntrainementProps {
  textes: Textes['entrainement'];
}

export function OngletEntrainement({ textes }: OngletEntrainementProps) {
  const [exercice, setExercice] = useState<ExerciceVlsm>(() => genererExercice());
  const [reponses, setReponses] = useState<Record<string, ReponseLigne>>({});
  const [correction, setCorrection] = useState<{
    lignes: CorrectionLigne[];
    score: number;
    total: number;
  } | null>(null);
  const [solutionVisible, setSolutionVisible] = useState(false);

  function nouveauTirage() {
    setExercice(genererExercice());
    setReponses({});
    setCorrection(null);
    setSolutionVisible(false);
  }

  function modifierReponse(id: string, champ: 'reseau' | 'prefixe', valeur: string) {
    setReponses((prev) => ({
      ...prev,
      [id]: {
        reseau: prev[id]?.reseau ?? '',
        prefixe: prev[id]?.prefixe ?? '',
        [champ]: valeur,
      },
    }));
  }

  function verifier() {
    setCorrection(corrigerExercice(exercice.reseauDepart, exercice.solution, reponses));
  }

  return (
    <div className="grille-bento">
      <section className="carte col-12 accent-jaune">
        <div className="entete-carte">
          <div>
            <h2 className="titre-section">{textes.titre}</h2>
            <p style={{ margin: '0.35rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {textes.consigne}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="bouton" onClick={nouveauTirage}>
              <RefreshCw size={14} aria-hidden="true" />
              {textes.nouvelExercice}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <span className="meta-mono">{textes.reseauImpose} :</span>
          <span className="chiffre-cle">{exercice.reseauDepart}</span>
          {correction && (
            <span
              className={`badge ${correction.score === correction.total ? 'ok' : 'attention'}`}
              style={{ marginLeft: 'auto' }}
            >
              {textes.score} : {correction.score} / {correction.total}
            </span>
          )}
        </div>
      </section>

      <section className="carte col-12">
        <div className="conteneur-tableau">
          <table>
            <thead>
              <tr>
                <th>{textes.colService}</th>
                <th>{textes.colHotes}</th>
                <th>{textes.colReseauSaisi}</th>
                <th>{textes.colPrefixeSaisi}</th>
                <th>{textes.colStatut}</th>
              </tr>
            </thead>
            <tbody>
              {exercice.solution.map((sr) => {
                const rep = reponses[sr.id] ?? { reseau: '', prefixe: '' };
                const etat = correction?.lignes.find((l) => l.id === sr.id);

                return (
                  <tr key={sr.id}>
                    <td>
                      <strong>{sr.nom}</strong>{' '}
                      <span className="meta-mono">(VLAN {sr.vlan})</span>
                    </td>
                    <td className="mono">{sr.hotesDemandes}</td>
                    <td>
                      <input
                        className="champ champ-compact"
                        type="text"
                        aria-label={`${textes.colReseauSaisi} ${sr.nom}`}
                        placeholder="192.168.10.0"
                        value={rep.reseau}
                        onChange={(e) => modifierReponse(sr.id, 'reseau', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        className="champ champ-prefixe"
                        type="text"
                        aria-label={`${textes.colPrefixeSaisi} ${sr.nom}`}
                        placeholder="/26"
                        value={rep.prefixe}
                        onChange={(e) => modifierReponse(sr.id, 'prefixe', e.target.value)}
                      />
                    </td>
                    <td>
                      {etat && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <span className={`badge ${etat.toutOk ? 'ok' : 'alerte'}`}>
                            {etat.toutOk ? textes.correct : textes.incorrect}
                          </span>
                          {!etat.toutOk && (
                            <span className="meta-mono">
                              {textes.attendu} : {etat.attenduReseau}
                              {etat.attenduPrefixe}
                            </span>
                          )}
                        </div>
                      )}
                      {!etat && solutionVisible && (
                        <span className="badge info">
                          {sr.reseauIp}/{sr.prefixe}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="barre-actions">
          <button type="button" className="bouton primaire" onClick={verifier}>
            <CheckCircle2 size={15} aria-hidden="true" />
            {textes.verifier}
          </button>
          <button
            type="button"
            className="bouton"
            onClick={() => setSolutionVisible((visible) => !visible)}
          >
            <Eye size={15} aria-hidden="true" />
            {textes.afficherSolution}
          </button>
        </div>
      </section>
    </div>
  );
}
