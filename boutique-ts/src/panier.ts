import type { LignePanier, Produit, Resume } from "./types.ts";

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
export const CODE_PROMO = "TERANGA10";
export const TAUX_REMISE_PROMO = 0.1;
export const SEUIL_LIVRAISON_GRATUITE = 30_000;
export const FRAIS_LIVRAISON = 2_000;

export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

export function resumeCommande(panier: LignePanier[], code: string): Resume {
  const sousTotal = totalPanier(panier);
  const remise = codeValide(code) ? Math.round(sousTotal * TAUX_REMISE_PROMO) : 0;
  const montantApresRemise = sousTotal - remise;
  const livraison = sousTotal === 0
    ? 0
    : montantApresRemise >= SEUIL_LIVRAISON_GRATUITE
      ? 0
      : FRAIS_LIVRAISON;

  return {
    sousTotal,
    remise,
    livraison,
    total: montantApresRemise + livraison,
  };
}
/* Ancienne version du résumé conservée :export const CODE_PROMO = "TERANGA10";

export const TAUX_REMISE = 10;

export const SEUIL_LIVRAISON = 30000;

export const FRAIS_LIVRAISON = 2000;
export function codeValide(code: string): boolean {
    return code.trim().toUpperCase() === CODE_PROMO;
}
export function resumeCommande(
    panier: LignePanier[],
    code: string
): Resume {

    const sousTotal = panier.reduce(
        (total, ligne) =>
            total + ligne.produit.prix * ligne.quantite,
        0
    );

    const remise = codeValide(code) && sousTotal > 0
        ? Math.round(sousTotal * TAUX_REMISE / 100)
        : 0;

    const apresRemise = sousTotal - remise;

    let livraison = 0;

    if (sousTotal > 0 && apresRemise < SEUIL_LIVRAISON) {
        livraison = FRAIS_LIVRAISON;
    }

    const total = apresRemise + livraison;

    return {
        sousTotal,
        remise,
        livraison,
        total
    };
}
*/
/* Ancien état global conservé :
let panier: LignePanier[] = [];
export function remplacerPanier(
    nouveauPanier: LignePanier[]
): void {
    panier = nouveauPanier;
}

*/
