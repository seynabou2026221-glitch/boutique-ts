import "./style.css";
import { catalogue } from "./catalogue.ts";
import { estTri, formatPrix, trierProduits } from "./outils.ts";
import { ajouterAuPanier, retirerDuPanier, nombreArticles, quantiteDans, changerQuantite, codeValide, resumeCommande, TAUX_REMISE_PROMO } from "./panier.ts";
import type { LignePanier, Produit, Tri } from "./types.ts";
import { panierVersTexte, texteVersPanier } from "./utils.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) throw new Error("Élément " + selecteur + " introuvable : vérifiez index.html");
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
const formulaireCodePromo = trouver<HTMLFormElement>("#form-code-promo");
const champCodePromo = trouver<HTMLInputElement>("#code-promo");
const messageCodePromo = trouver<HTMLParagraphElement>("#message-code-promo");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const choixTri = trouver<HTMLSelectElement>("#tri");
const messagePanierVide = document.getElementById("message-panier-vide") as HTMLParagraphElement;
const boutonViderPanier = document.getElementById("btnVider") as HTMLButtonElement;
const affichageNombreArticles = document.getElementById("nombre-articles") as HTMLSpanElement;
let panier: LignePanier[] = [];
function sauvegarderPanierActif(): void {
  try {
    localStorage.setItem("boutique-panier", panierVersTexte(panier));
  } catch (erreur) {
    console.error("Impossible de sauvegarder le panier :", erreur);
  }
}

function chargerPanierActif(): void {
  try {
    panier = texteVersPanier(localStorage.getItem("boutique-panier"), catalogue);
  } catch (erreur) {
    console.error("Impossible de charger le panier :", erreur);
    panier = [];
  }
}
let codePromo = "";
let triActuel: Tri = "aucun";

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const quantite = quantiteDans(panier, produit.id);
  const reste = Math.max(0, produit.stock - quantite);
  const stock = document.createElement("p");
  stock.className = "stock";

  const bouton = document.createElement("button");
  bouton.type = "button";
  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stock.textContent = reste <= 3 ? `Plus que ${reste} disponible(s)` : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
      afficherCatalogue();
    });
  }

  carte.append(titre, prix, stock, bouton);
  return carte;
}

function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  const produitsFiltres = catalogue.filter((produit) =>
    (categorie === "toutes" || produit.categorie === categorie) &&
    produit.nom.toLowerCase().includes(recherche),
  );
  return trierProduits(produitsFiltres, triActuel);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const item = document.createElement("li");
  const montantLigne = ligne.produit.prix * ligne.quantite;

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "−";
  boutonMoins.setAttribute("aria-label", `Diminuer la quantité de ${ligne.produit.nom}`);
  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.setAttribute("aria-label", `Augmenter la quantité de ${ligne.produit.nom}`);
  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
    afficherCatalogue();
  });

  const details = document.createElement("span");
  details.textContent = ` ${ligne.produit.nom} : ${formatPrix(montantLigne)} `;

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  item.append(boutonMoins, document.createTextNode(" "), quantite,
    document.createTextNode(" "), boutonPlus, details, boutonRetirer);
  return item;
}
function mettreAJourEtatPanier(): void {
  const panierEstVide = panier.length === 0;
  messagePanierVide.hidden = !panierEstVide;
  boutonViderPanier.disabled = panierEstVide;
  affichageNombreArticles.textContent = String(nombreArticles(panier));
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  const resume = resumeCommande(panier, codePromo);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent = resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
  compteur.textContent = String(nombreArticles(panier));
  mettreAJourEtatPanier();
  sauvegarderPanierActif();
}

formulaireCodePromo.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  const codeSaisi = champCodePromo.value;
  if (codeValide(codeSaisi)) {
    codePromo = codeSaisi;
    messageCodePromo.textContent = `Code ${codeSaisi.trim().toUpperCase()} appliqué : ${TAUX_REMISE_PROMO * 100} % de remise.`;
  } else {
    codePromo = "";
    messageCodePromo.textContent = "Code inconnu.";
  }
  afficherPanier();
});
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
choixTri.addEventListener("change", () => {
  const valeur = choixTri.value;
  if (estTri(valeur)) {
    triActuel = valeur;
    afficherCatalogue();
  }
});
boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm("Voulez-vous vraiment vider votre panier ?");
  if (confirmation) {
    panier = [];
    afficherPanier();
    afficherCatalogue();
  }
});

chargerPanierActif();
afficherCatalogue();
afficherPanier();
/*
import {
    obtenirPanier,
    calculerTotal,
    nombreArticles,
    retirerDuPanier,
    modifierQuantite
} from "./panier";

import { afficherCatalogue } from "./catalogue";
const boutonMoins = document.createElement("button");
boutonMoins.textContent = "−";

const quantiteElement = document.createElement("span");
quantiteElement.textContent = String(ligne.quantite);

const boutonPlus = document.createElement("button");
boutonPlus.textContent = "+";

boutonPlus.disabled =
    ligne.quantite >= ligne.produit.stock;

// Bouton moins
boutonMoins.addEventListener("click", () => {
    modifierQuantite(
        ligne.produit.id,
        ligne.quantite - 1
    );

    afficherPanier();
    afficherCatalogue();
});

// Bouton plus
boutonPlus.addEventListener("click", () => {
    modifierQuantite(
        ligne.produit.id,
        ligne.quantite + 1
    );

    afficherPanier();
    afficherCatalogue();
});
ligneElement.appendChild(boutonMoins);
ligneElement.appendChild(quantiteElement);
ligneElement.appendChild(boutonPlus);

*/
/* Ancien branchement promo conservé :`r`nlet codePromoActif = "";

function afficherResumeCommande(): void {

    const resume = resumeCommande(
        obtenirPanier(),
        codePromoActif
    );

    const formatPrix = (prix: number): string => {
        return prix.toLocaleString("fr-FR") + " FCFA";
    };

    const sousTotalElement =
        document.querySelector("#sous-total");

    const remiseElement =
        document.querySelector("#remise");

    const livraisonElement =
        document.querySelector("#livraison");

    const totalElement =
        document.querySelector("#total-commande");

    if (sousTotalElement) {
        sousTotalElement.textContent =
            formatPrix(resume.sousTotal);
    }

    if (remiseElement) {
        remiseElement.textContent =
            formatPrix(resume.remise);
    }

    if (livraisonElement) {
        livraisonElement.textContent =
            resume.livraison === 0
                ? "Offerte"
                : formatPrix(resume.livraison);
    }

    if (totalElement) {
        totalElement.textContent =
            formatPrix(resume.total);
    }
}
const formulairePromo =
    document.querySelector<HTMLFormElement>("#form-promo");

const champCodePromo =
    document.querySelector<HTMLInputElement>("#code-promo");

const messagePromo =
    document.querySelector<HTMLParagraphElement>("#message-promo");

formulairePromo?.addEventListener("submit", (event) => {

    event.preventDefault();

    const code = champCodePromo?.value ?? "";

    if (code.trim() === "") {
        codePromoActif = "";

        if (messagePromo) {
            messagePromo.textContent = "";
        }

    } else if (codeValide(code)) {

        codePromoActif = code;

        if (messagePromo) {
            messagePromo.textContent =
                "Code TERANGA10 appliqué : 10 % de remise.";
        }

    } else {

        codePromoActif = "";

        if (messagePromo) {
            messagePromo.textContent = "Code inconnu.";
        }
    }

    afficherResumeCommande();
});

afficherResumeCommande();
function afficherPanier()
*/
/* Ancienne tentative de sauvegarde conservée :
remplacerPanier
panierVersTexte,
texteVersPanier
import {
    panierVersTexte,
    texteVersPanier
} from "./utils";
function sauvegarderPanier(): void {

    try {

        const texte = panierVersTexte(
            obtenirPanier()
        );

        localStorage.setItem(
            "boutique-panier",
            texte
        );

    } catch (erreur) {

        console.error(
            "Impossible de sauvegarder le panier :",
            erreur
        );
    }
}
function chargerPanier(): void {

    try {

        const texte = localStorage.getItem(
            "boutique-panier"
        );

        const panierRestaure = texteVersPanier(
            texte,
            catalogue
        );

        remplacerPanier(panierRestaure);

    } catch (erreur) {

        console.error(
            "Impossible de charger le panier :",
            erreur
        );

        remplacerPanier([]);
    }
}
chargerPanier();

afficherPanier();
afficherCatalogue();
sauvegarderPanier();
bouton.addEventListener("click", () => {

    ajouterAuPanier(produit);

    sauvegarderPanierActif();

    afficherPanier();
    afficherCatalogue();

});
boutonPlus.addEventListener("click", () => {

    modifierQuantite(
        ligne.produit.id,
        ligne.quantite + 1
    );

    sauvegarderPanierActif();

    afficherPanier();
    afficherCatalogue();

});
boutonMoins.addEventListener("click", () => {

    modifierQuantite(
        ligne.produit.id,
        ligne.quantite - 1
    );

    sauvegarderPanierActif();

    afficherPanier();
    afficherCatalogue();

});
boutonRetirer.addEventListener("click", () => {

    retirerDuPanier(ligne.produit.id);

    sauvegarderPanierActif();

    afficherPanier();
    afficherCatalogue();

});
*/
