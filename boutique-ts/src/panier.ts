import type { LignePanier, Produit } from "./types.ts";

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  const ligneExistante = panier.find((ligne) => ligne.produit.id === produit.id);

  if (ligneExistante) {
    if (ligneExistante.quantite >= produit.stock) return panier;
    return panier.map((ligne) =>
      ligne.produit.id === produit.id
        ? { ...ligne, quantite: ligne.quantite + 1 }
        : ligne,
    );
  }

  if (produit.stock <= 0) return panier;
  return [...panier, { produit, quantite: 1 }];
}

export function retirerDuPanier(panier: LignePanier[], produitId: number): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== produitId);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.produit.prix * ligne.quantite, 0);
}
