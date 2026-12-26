import type { Produit, LignePanier } from './types';

// 1. Ajouter un produit (ou incrémenter sa quantité)
export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  const existeDeja = panier.some((ligne) => ligne.produit.id === produit.id);

  if (!existeDeja) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map((ligne) =>
    ligne.produit.id === produit.id
      ? { ...ligne, quantite: ligne.quantite + 1 }
      : ligne
  );
}

// 2. Retirer complètement la ligne d'un produit via son id
export function retirerDuPanier(panier: LignePanier[], idProduit: number): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== idProduit);
}

// 3. Calculer le nombre total d'articles (somme des quantités)
export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

// 4. Calculer le prix total du panier (somme de prix * quantité)
export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.produit.prix * ligne.quantite, 0);
}