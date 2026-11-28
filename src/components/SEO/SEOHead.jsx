// src/components/SEO/SEOHead.jsx
// Les balises SEO principales (description, Open Graph, données structurées) sont
// directement dans public/index.html, pour être lues même sans JavaScript.
// Ici on remet juste le titre de l'accueil quand on revient d'une autre page du site.
import { Helmet } from 'react-helmet-async';

function SEOHead() {
  return (
    <Helmet>
      <title>Mimosa – Brunch à Nantes centre & pâtisseries maison</title>
    </Helmet>
  );
}

export default SEOHead;
