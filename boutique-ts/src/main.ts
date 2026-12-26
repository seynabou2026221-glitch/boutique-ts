import "./style.css";
import { catalogue } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
import { ajouterAuPanier, retirerDuPanier, nombreArticles, totalPanier, quantiteDans } from "./panier.ts";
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
const messagePanierVide = document.getElementById("message-panier-vide") as HTMLParagraphElement;
const boutonViderPanier = document.getElementById("btnVider") as HTMLButtonElement;
const affichageNombreArticles = document.getElementById("nombre-articles") as HTMLSpanElement;
let panier: LignePanier[] = [];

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
    afficherCatalogue();
  });
  item.append(boutonRetirer);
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
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
  mettreAJourEtatPanier();
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm("Voulez-vous vraiment vider votre panier ?");
  if (confirmation) {
    panier = [];
    afficherPanier();
    afficherCatalogue();
  }
});

afficherCatalogue();
afficherPanier();
