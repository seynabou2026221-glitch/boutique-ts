import "./style.css";
import { catalogue } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
import { ajouterAuPanier, retirerDuPanier, nombreArticles, totalPanier } from "./panier.ts";
import type { LignePanier, Produit } from "./types.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) throw new Error("Élément " + selecteur + " introuvable : vérifiez index.html");
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
let panier: LignePanier[] = [];

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";
  const titre = document.createElement("h3");
  titre.textContent = produit.nom;
  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = produit.stock === 0 ? "Épuisé" : "Ajouter au panier";
  bouton.disabled = produit.stock === 0;
  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
  });
  carte.append(titre, prix, bouton);
  return carte;
}

function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  return catalogue.filter((produit) =>
    (categorie === "toutes" || produit.categorie === categorie) &&
    produit.nom.toLowerCase().includes(recherche),
  );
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
  item.append(document.createTextNode(
    ligne.quantite + " x " + ligne.produit.nom + " : " + formatPrix(montantLigne) + " ",
  ));
  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });
  item.append(boutonRetirer);
  return item;
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
afficherCatalogue();
afficherPanier();
// Récupération des éléments HTML
const messagePanierVide = document.getElementById(
    "message-panier-vide"
) as HTMLParagraphElement;

const boutonViderPanier = document.getElementById(
    "btn-vider-panier"
) as HTMLButtonElement;

const affichageNombreArticles = document.getElementById(
    "nombre-articles"
) as HTMLSpanElement;


// Mise à jour de l'affichage du panier
function mettreAJourEtatPanier(): void {

    const panierEstVide = panier.length === 0;

    // Afficher ou cacher le message
    messagePanierVide.hidden = !panierEstVide;

    // Désactiver le bouton si le panier est vide
    boutonViderPanier.disabled = panierEstVide;

    // Actualiser le nombre d'articles
    affichageNombreArticles.textContent = String(
        panier.reduce((total, ligne) => total + ligne.quantite, 0)
    );
}


// Bouton pour vider le panier
boutonViderPanier.addEventListener("click", () => {

    const confirmation = confirm(
        "Voulez-vous vraiment vider votre panier ?"
    );

    if (confirmation) {

        // Vider le panier
        panier = [];

        // Actualiser les affichages
        mettreAJourEtatPanier();

        afficherPanier();

        afficherCatalogue();
    }
});


// Affichage initial
mettreAJourEtatPanier();