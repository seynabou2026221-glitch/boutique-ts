import type { LignePanier, Produit } from "./types.ts";

export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  return panier.find((ligne) => ligne.produit.id === idProduit)?.quantite ?? 0;
}

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  if (produit.stock <= 0 || quantiteDans(panier, produit.id) >= produit.stock) {
    return panier;
  }

  const ligneExistante = panier.find((ligne) => ligne.produit.id === produit.id);
  if (ligneExistante) {
    return panier.map((ligne) =>
      ligne.produit.id === produit.id
        ? { ...ligne, quantite: ligne.quantite + 1 }
        : ligne,
    );
  }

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

export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  ecart: number,
): LignePanier[] {
  const panierMisAJour = panier.map((ligne) =>
    ligne.produit.id === idProduit
      ? {
          ...ligne,
          quantite: Math.max(
            0,
            Math.min(ligne.produit.stock, ligne.quantite + ecart),
          ),
        }
      : ligne,
  );

  return panierMisAJour.filter((ligne) => ligne.quantite > 0);
}

export function modifierQuantite(
  panier: LignePanier[],
  id: number,
  nouvelleQuantite: number,
): LignePanier[] {
  const quantiteActuelle = quantiteDans(panier, id);
  return changerQuantite(panier, id, nouvelleQuantite - quantiteActuelle);
}