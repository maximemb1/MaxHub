import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { get_stats } from './utils'
import { loadSave, Save } from './storage'
import './index.css'
import './AppM.css'
import './boutique.css'

/* symbole: ⁜ ◌ ◷ ◯ 〰 ⩶ ⩵ ▦  ⁂*/

const articles = [
  {
    id: 'balle-pacman',
    type: "balle",
    name: 'Balle pac-man',
    game: 'Casse-Brique',
    description: 'Une balle qui va manger des briques.',
    price: 200,
    symbol: '◯',
    style: 'jaune',
  },
  {
    id: 'raquette-snake',
    name: 'Raqquette snake',
    game: 'Casse-Brique',
    description: 'Une raquette sssuper ssstylé.',
    price: 220,
    symbol: '〰',
    style: 'vert',
  },
  {
    id: 'choix-couleur',
    name: 'Choisis la couleur',
    game: 'Casse-brique',
    description: 'Un nouveau thèmes à ton goût.',
    price: 300,
    symbol: '⁜',
    style: 'rose',
  },
  {
    id: 'couronne',
    name: 'Couronne',
    game: 'Snake',
    description: 'Un nouveau roi est né.',
    price: 180,
    symbol: '◌',
    style: 'dore',
  },
  {
    id: 'bonnet-noel',
    name: 'Bonnet de Noël',
    game: 'Snake',
    description: 'Un couvre chef pour les fêtes.',
    price: 220,
    symbol: '⁂',
    style: 'rouge',
  },
  {
    id: 'chapeau-sorciere',
    name: 'Chapeau de Sorcière',
    game: 'Snake',
    description: 'This is Halloween.',
    price: 180,
    symbol: '⨺',
    style: 'orange',
  },
  {
    id: 'mapMH',
    name: 'Map Pac-Man',
    game: 'PacMan',
    description: 'Une nouvel map rien que pour toi.',
    price: 210,
    symbol: '▦',
    style: 'vert',
  },
  {
    id: 'fantome-halloween',
    name: "Skin d'halloween",
    game: 'PacMan',
    description: 'Les fantômes fêtent halloween eux aussi.',
    price: 210,
    symbol: '⁜',
    style: 'rose',
  },
]

const calculCreditsDispo = () => {
  const {cb, snake, pm} = get_stats();

  const orCb = Number(cb.stats?.or_ttl) || 0;
  const orSnake = Number(snake.stats?.or_ttl) || 0;
  const orPm = Number(pm.bille_mangees) || 0;

  const totalOr =  orCb + orSnake + orPm ;
  const creditsTotal = Math.floor(totalOr / 4);

  const dataSave = loadSave();
  const creditsRestants = creditsTotal - dataSave.credits_depenses;

  return Math.max(0, creditsRestants);
}

const alreadyBuy = (article) => {
  const data = loadSave();
  return data.items_debloques?.[article.game.toLocaleLowerCase()].includes(article.id);
}


function Boutique() {
  const [panier, setPanier] = useState([])
  const nombreArticles = panier.length
  const total = articles.reduce(
    (somme, article) => somme + (panier.includes(article.id) ? article.price : 0),
    0,
  )


  function ajouterAuPanier(article) {
    if (verfierCredits(article.price)) {
      setPanier((contenu) => contenu.includes(article.id) ? contenu : [...contenu, article.id])
    }
  }

  function retirerDuPanier(id) {
    setPanier((contenu) => contenu.filter((articleId) => articleId !== id))
  }

  const [credits, setCredits] = useState(() => calculCreditsDispo());

  const verfierCredits = (prix) => {
    if (credits >= prix) return true;
    return false;
  }

  const payer = () => {
    const data = loadSave();
    const achats = panier.filter((articleId) => {
      if (alreadyBuy(articles.find((item) => item.id === articleId))) {
        showMessage("erreur", `Tu as déjà acheté ${panier.length <= 1 ? 'cet' : `ces ${panier.length}`} article${panier.length > 1 ? 's':''} !`);
        return false
      }
      return true
    })

    if (achats.length === 0) {
      setPanier([])
      return
    }

    const totalAchat = achats.reduce((somme, articleId) => {
      const article = articles.find((item) => item.id === articleId)
      return somme + (article?.price ?? 0)
    }, 0)

    if (!verfierCredits(totalAchat)) {
      showMessage("erreur","Pas assez de crédits !");
      return ;
    }

    achats.forEach((articleId) => {
      const article = articles.find((item) => item.id === articleId);
      if (!data.items_debloques?.[article.game.toLocaleLowerCase()]) {
        data.items_debloques[article.game.toLocaleLowerCase()] = [];
      }
      data.items_debloques?.[article.game.toLocaleLowerCase()].push(article.id);
    });

    data.credits_depenses += totalAchat

    Save(data)

    setPanier([])
    setCredits(() => calculCreditsDispo())

    showMessage("reussi", `${achats.length} Achat${achats.length > 1 ? 's':''} réussi${achats.length > 1 ? 's':''} !`)
  }

  const [message, setMessage] = useState({});

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({}), 3000);
  }

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="./index.html#accueil" aria-label="MaxHub, accueil">
          MaxHub<span>.</span>
        </a>
        <nav className="main-nav" aria-label="Navigation principale">
          <a href="./index.html#stats">STATS</a>
          <a href="./index.html#jeux">JEUX DISPONIBLES</a>
          <a href="./index.html" className="nav-cta" aria-current="page">
            ACCUEIL<span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <main className="boutique page-width">

        {message.text && (
          <div className={`message ${message.type}`} role="alert">
            {message.text}
          </div>
        )}

        <section className="boutique-intro">
            <p className="eyebrow"><span className="eyebrow-dot" />LA BOUTIQUE MAXHUB</p>
            <h1>Personnalise <span className="title-gradient">ta partie.</span></h1>
            <p className="boutique-description">
              Découvre des objets inspirés de tes jeux préférés. Gagne de l'or dans les jeux et ils se convertissent en crédits ! Achète tout les items et rends ton compte exeptionnel.
              <br /> <br />Crédits disponibles: <strong>{credits} crédits</strong> ✦
            </p>
        </section>

        <div className="boutique-layout">

          <section className="catalogue" aria-labelledby="titre-catalogue">
              <div className="boutique-section-heading">
                <div>
                  <p className="eyebrow">SÉLECTION MAXHUB</p>
                  <h2 id="titre-catalogue">Les articles</h2>
                </div>
                <span className="cart-count" aria-live="polite">
                  {nombreArticles} article{nombreArticles > 1 ? 's' : ''}
                </span>
              </div>

              <div className="product-grid">
                  {articles.map((article) => (
                      <article className="product-card" key={article.id}>

                        <div className={`product-art product-art-${article.style}`} aria-hidden="true">
                          <span>{article.symbol}</span>
                          <small>{article.game}</small>
                        </div>

                        <div className="product-info">
                            <p className="product-game">{article.game}</p>
                            <h3>{article.name}</h3>
                            <p className="product-description">{article.description}</p>
                            
                            <div className="product-buy">
                                <strong>{article.price} <span>crédits</span></strong>

                                {panier.includes(article.id) ? (
                                    <button type="button" onClick={() => retirerDuPanier(article.id)}>
                                      Retirer <span aria-hidden="true">-</span>
                                    </button>
                                  ) : verfierCredits(article.price) ? (
                                    <button className="can-buy" type="button" onClick={() => ajouterAuPanier(article)}>
                                      Ajouter <span aria-hidden="true">+</span>
                                    </button>
                                  ) : (<button className="cant-buy" type="button" onClick={() => ajouterAuPanier(article)}>
                                    Ajouter <span aria-hidden="true">+</span>
                                  </button>
                                )}
                            
                            </div>
                        </div>

                      </article>
                  ))}
              </div>

          </section>

          <aside className="cart-panel" aria-labelledby="titre-panier">
              <p className="eyebrow">TA SÉLECTION</p>
              <h2 id="titre-panier">Panier</h2>
              <p className="cart-empty"><strong>{credits} crédits</strong> disponibles.</p>
              {nombreArticles === 0 ? (
                  <p className="cart-empty">Ton panier est vide. Ajoute un article pour le voir ici.</p>
                ) : (
                  <>
                    <ul className="cart-list">
                        {articles.filter((article) => panier.includes(article.id)).map((article) => (
                          <li className="cart-item" key={article.id}>
                            <div>
                              <strong>{article.name}</strong>
                              <span>{article.price} crédits</span>
                            </div>

                            <div className="cart-quantity">
                              <span>1</span>

                              <button type="button" aria-label={`Retirer un ${article.name} du panier`}
                                onClick={() => retirerDuPanier(article.id)} >
                                -
                              </button>
                            </div>
                        </li>
                      ))}
                    </ul>

                    <div className="cart-total">
                      <span>Total</span>
                      <strong>{total} crédits</strong>
                    </div>
                    
                    <div className="cart-payer">
                      <button className="cart-btn-payer" onClick={() => payer()}>Acheter</button>
                    </div>

                    <p className="cart-note">Aucune offre créer un avantage en jeu — exclusivement des cosmétiques.</p>
                  </>
                )}
          </aside>
        </div>
      </main>

      <footer className="footer page-width">
        <a className="wordmark" href="./index.html#accueil" aria-label="MaxHub, accueil">
          MaxHub<span>.</span>
        </a>
        <p>© 2026 MaxHub.</p>
        <a className="footer-cta" href="./index.html#accueil">Retour à l’accueil <span>↗</span></a>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')).render(<Boutique />)
