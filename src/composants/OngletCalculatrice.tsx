import { useState } from 'react';
import { details, enBinaire, ipVersNombre } from '../ip';
import type { Textes } from '../textes';

interface OngletCalculatriceProps {
  textes: Textes['calculatrice'];
}

function BinaireColore({ binaire, prefixe }: { binaire: string; prefixe: number }) {
  let indexBit = 0;

  return (
    <div className="ligne-binaire">
      {binaire.split('').map((car, i) => {
        if (car === '.') {
          return (
            <span key={i} className="point-binaire">
              .
            </span>
          );
        }
        const estReseau = indexBit < prefixe;
        indexBit += 1;
        return (
          <span key={i} className={estReseau ? 'bit-reseau' : 'bit-hote'}>
            {car}
          </span>
        );
      })}
    </div>
  );
}

export function OngletCalculatrice({ textes }: OngletCalculatriceProps) {
  const [saisie, setSaisie] = useState('192.168.10.42/26');

  let info = null;
  let erreur = false;
  try {
    info = details(saisie);
  } catch {
    erreur = true;
  }

  return (
    <div className="grille-bento">
      <section className="carte col-12">
        <h2 className="titre-section">{textes.titre}</h2>
        <div className="champ-groupe" style={{ maxWidth: '340px' }}>
          <label htmlFor="champ-calc-cidr">{textes.champCidr}</label>
          <input
            id="champ-calc-cidr"
            className="champ"
            type="text"
            value={saisie}
            onChange={(e) => setSaisie(e.target.value)}
            spellCheck={false}
          />
        </div>

        {erreur && (
          <div className="alerte-boite" style={{ marginTop: '0.85rem' }} role="alert">
            {textes.erreur}
          </div>
        )}

        {info?.corrige && (
          <div className="info-boite">
            {textes.corrigeInfo} : {info.adresseSaisieIp} -&gt; {info.cidr}
          </div>
        )}
      </section>

      {info && (
        <>
          <section className="carte col-12 accent-vert">
            <div className="grille-details">
              <div className="tuile-detail">
                <div className="etiquette">{textes.reseau}</div>
                <div className="valeur">{info.cidr}</div>
              </div>
              <div className="tuile-detail">
                <div className="etiquette">{textes.masque}</div>
                <div className="valeur">{info.masqueIp}</div>
              </div>
              <div className="tuile-detail">
                <div className="etiquette">{textes.masqueInverse}</div>
                <div className="valeur">{info.masqueInverseIp}</div>
              </div>
              <div className="tuile-detail">
                <div className="etiquette">{textes.premiere}</div>
                <div className="valeur">{info.premiereIp}</div>
              </div>
              <div className="tuile-detail">
                <div className="etiquette">{textes.derniere}</div>
                <div className="valeur">{info.derniereIp}</div>
              </div>
              <div className="tuile-detail">
                <div className="etiquette">{textes.diffusion}</div>
                <div className="valeur">{info.diffusionIp}</div>
              </div>
              <div className="tuile-detail">
                <div className="etiquette">{textes.totalAdresses}</div>
                <div className="valeur">{info.totalAdresses.toLocaleString()}</div>
              </div>
              <div className="tuile-detail">
                <div className="etiquette">{textes.hotesUtilisables}</div>
                <div className="valeur">{info.nombreHotes.toLocaleString()}</div>
              </div>
              <div className="tuile-detail">
                <div className="etiquette">{textes.portee}</div>
                <div className="valeur">
                  <span className={`badge ${info.estPrive ? 'ok' : 'attention'}`}>
                    {info.estPrive ? textes.prive : textes.public}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="carte col-12 accent-magenta">
            <div className="entete-carte">
              <h2 className="titre-section">{textes.binaireTitre}</h2>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <span className="badge info">
                  {textes.partieReseau} ({info.prefixe} bits)
                </span>
                <span className="badge alerte">
                  {textes.partieHote} ({32 - info.prefixe} bits)
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <div className="meta-mono" style={{ marginBottom: '0.3rem' }}>
                  {textes.adresseSaisie} ({info.adresseSaisieIp})
                </div>
                <BinaireColore binaire={enBinaire(ipVersNombre(info.adresseSaisieIp))} prefixe={info.prefixe} />
              </div>

              <div>
                <div className="meta-mono" style={{ marginBottom: '0.3rem' }}>
                  {textes.reseau} ({info.reseauIp})
                </div>
                <BinaireColore binaire={enBinaire(info.reseau)} prefixe={info.prefixe} />
              </div>

              <div>
                <div className="meta-mono" style={{ marginBottom: '0.3rem' }}>
                  {textes.masque} ({info.masqueIp})
                </div>
                <BinaireColore binaire={enBinaire(info.masque)} prefixe={info.prefixe} />
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
