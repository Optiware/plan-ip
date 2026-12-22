import { useState } from 'react';
import type { BlocLibre, SousReseau } from '../vlsm';
import type { Textes } from '../textes';

const COULEURS_SEGMENTS = [
  '#06b6d4',
  '#10b981',
  '#ec4899',
  '#eab308',
  '#38bdf8',
  '#34d399',
  '#f472b6',
  '#facc15',
];

interface SegmentCarte {
  cle: string;
  debut: number;
  taille: number;
  cidr: string;
  estLibre: boolean;
  couleur: string;
  nom?: string;
  vlan?: number;
  hotesDemandes?: number;
  hotesDisponibles?: number;
}

interface CarteAdressesProps {
  sousReseaux: SousReseau[];
  blocsLibres: BlocLibre[];
  totalAdresses: number;
  textes: Textes['plan'];
}

export function CarteAdresses({
  sousReseaux,
  blocsLibres,
  totalAdresses,
  textes,
}: CarteAdressesProps) {
  const [segmentActif, setSegmentActif] = useState<string | null>(null);

  const segments: SegmentCarte[] = [
    ...sousReseaux.map((sr, index) => ({
      cle: `sr-${sr.id}`,
      debut: sr.reseau,
      taille: sr.totalAdresses,
      cidr: sr.cidr,
      estLibre: false,
      couleur: COULEURS_SEGMENTS[index % COULEURS_SEGMENTS.length],
      nom: sr.nom,
      vlan: sr.vlan,
      hotesDemandes: sr.hotesDemandes,
      hotesDisponibles: sr.hotesDisponibles,
    })),
    ...blocsLibres.map((bloc, index) => ({
      cle: `libre-${bloc.reseau}-${index}`,
      debut: bloc.reseau,
      taille: bloc.taille,
      cidr: bloc.cidr,
      estLibre: true,
      couleur: '',
    })),
  ].sort((a, b) => a.debut - b.debut);

  const selection = segments.find((s) => s.cle === segmentActif) ?? segments[0] ?? null;

  return (
    <section className="carte col-12" aria-label={textes.carteTitre}>
      <div className="entete-carte">
        <h2 className="titre-section">{textes.carteTitre}</h2>
        <span className="meta-mono">{textes.carteAide}</span>
      </div>

      <div className="bande-adresses" role="list">
        {segments.map((seg) => {
          const part = (seg.taille / totalAdresses) * 100;
          const etiquette = seg.estLibre
            ? `${textes.carteLegendeLibre} ${seg.cidr}`
            : `${seg.nom} (VLAN ${seg.vlan}) ${seg.cidr}`;

          return (
            <button
              key={seg.cle}
              type="button"
              role="listitem"
              className={`segment-adresse${seg.estLibre ? ' libre' : ''}`}
              style={{
                flexGrow: seg.taille,
                flexBasis: `${part}%`,
                backgroundColor: seg.estLibre ? undefined : seg.couleur,
              }}
              aria-label={etiquette}
              onMouseEnter={() => setSegmentActif(seg.cle)}
              onFocus={() => setSegmentActif(seg.cle)}
              onClick={() => setSegmentActif(seg.cle)}
            >
              {part >= 9 ? (seg.estLibre ? seg.cidr.split('/')[1] && `/${seg.cidr.split('/')[1]}` : seg.nom) : ''}
            </button>
          );
        })}
      </div>

      {selection && (
        <div className="detail-segment" aria-live="polite">
          <div>
            {selection.estLibre ? (
              <span className="badge info">{textes.carteLegendeLibre}</span>
            ) : (
              <span className="badge ok">
                VLAN {selection.vlan} — {selection.nom}
              </span>
            )}
          </div>
          <div>{selection.cidr}</div>
          <div>
            {selection.estLibre
              ? `${selection.taille} IP`
              : `${selection.hotesDemandes} / ${selection.hotesDisponibles} (${selection.taille} IP)`}
          </div>
        </div>
      )}

      <div className="legende-carte">
        {segments
          .filter((s) => !s.estLibre)
          .map((s) => (
            <span key={s.cle} className="point-legende">
              <span className="pastille" style={{ backgroundColor: s.couleur }} />
              {s.nom} ({s.cidr})
            </span>
          ))}
        {blocsLibres.length > 0 && (
          <span className="point-legende">
            <span className="pastille libre" />
            {textes.carteLegendeLibre}
          </span>
        )}
      </div>
    </section>
  );
}
