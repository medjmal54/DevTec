import { Link } from 'react-router-dom'
import './NotFound.css'

function NotFound() {
  return (
    <main className="notfound-page">
      <h1 className="notfound-page__title">Page introuvable</h1>
      <p className="notfound-page__text">
        La page que vous cherchez n’existe pas ou a été déplacée.
      </p>

      <div className="notfound-wrapper" aria-hidden="true">
        <div className="notfound-main">
          <div className="notfound-antenna">
            <div className="notfound-antenna-shadow"></div>
            <div className="notfound-a1"></div>
            <div className="notfound-a1d"></div>
            <div className="notfound-a2"></div>
            <div className="notfound-a2d"></div>
            <div className="notfound-a-base"></div>
          </div>

          <div className="notfound-tv">
            <div className="notfound-curve">
              <svg
                className="notfound-curve-svg"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                xmlnsXlink="http://www.w3.org/1999/xlink"
                viewBox="0 0 189.929 189.929"
                xmlSpace="preserve"
              >
                <path d="M70.343,70.343c-30.554,30.553-44.806,72.7-39.102,115.635l-29.738,3.951C-5.442,137.659,11.917,86.34,49.129,49.13
        C86.34,11.918,137.664-5.445,189.928,1.502l-3.95,29.738C143.041,25.54,100.895,39.789,70.343,70.343z"></path>
              </svg>
            </div>

            <div className="notfound-display">
              <div className="notfound-screen-out">
                <div className="notfound-screen-out-inner">
                  <div className="notfound-screen">
                    <span className="notfound-screen-text">NOT FOUND</span>
                  </div>
                  <div className="notfound-screen-m">
                    <span className="notfound-screen-text">NOT FOUND</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="notfound-lines">
              <div className="notfound-line-1"></div>
              <div className="notfound-line-2"></div>
              <div className="notfound-line-3"></div>
            </div>

            <div className="notfound-buttons">
              <div className="notfound-b1"><div></div></div>
              <div className="notfound-b2"></div>
              <div className="notfound-speakers">
                <div className="notfound-g1">
                  <div className="notfound-g11"></div>
                  <div className="notfound-g12"></div>
                  <div className="notfound-g13"></div>
                </div>
                <div className="notfound-g"></div>
                <div className="notfound-g"></div>
              </div>
            </div>
          </div>

          <div className="notfound-bottom">
            <div className="notfound-base-1"></div>
            <div className="notfound-base-2"></div>
            <div className="notfound-base-3"></div>
          </div>
        </div>

        <div className="notfound-big-404">
          <div className="notfound-big-404-1">4</div>
          <div className="notfound-big-404-2">0</div>
          <div className="notfound-big-404-3">4</div>
        </div>
      </div>

      <Link className="notfound-page__link" to="/">Retour à l’accueil</Link>
    </main>
  )
}

export default NotFound
