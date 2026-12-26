export function panierVersTexte(
    panier: LignePanier[]
): string {

    const donnees = panier.map(ligne => ({
        id: ligne.produit.id,
        quantite: ligne.quantite
    }));

    return JSON.stringify(donnees);
}
export function texteVersPanier(
    texte: string | null,
    catalogue: Produit[]
): LignePanier[] {

    if (!texte) {
        return [];
    }

    try {

        const donnees: unknown = JSON.parse(texte);

        if (!Array.isArray(donnees)) {
            return [];
        }

        const panier: LignePanier[] = [];

        for (const element of donnees) {

            if (
                typeof element !== "object" ||
                element === null ||
                !("id" in element) ||
                !("quantite" in element)
            ) {
                continue;
            }

            const id = element.id;
            const quantite = element.quantite;

            if (
                typeof id !== "number" ||
                !Number.isSafeInteger(id) ||
                typeof quantite !== "number" ||
                !Number.isSafeInteger(quantite) ||
                quantite <= 0
            ) {
                continue;
            }

            const produit = catalogue.find(
                p => p.id === id
            );

            if (!produit || produit.stock <= 0) {
                continue;
            }

            // Refuser toute quantité supérieure au stock
            if (quantite > produit.stock) {
                continue;
            }

            // Éviter les doublons de produits
            if (panier.some(
                ligne => ligne.produit.id === id
            )) {
                continue;
            }

            panier.push({
                produit,
                quantite
            });
        }

        return panier;

    } catch {
        return [];
    }
}
import type { LignePanier, Produit } from "./types";