import "./style.css"
console.log("La boutique démarre");
import { formatPrix } from "./outils.ts";
console.log(formatPrix(62000));

function trouver<T extends HTMLElement>(selecteur: string): T {
    const element = document.querySelector<T>(selecteur);

    if (!element) {
        throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
    }

    return element;
}

// Récupération des éléments HTML
const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
function creerCarte(produit: Produit): HTMLElement {
    // Création de la carte
    const carte = document.createElement("article");
    carte.className = "carte";

    // Nom du produit
    const titre = document.createElement("h3");
    titre.textContent = produit.nom;

    // Prix du produit
    const prix = document.createElement("p");
    prix.textContent = formatPrix(produit.prix);

    // Bouton d'ajout au panier
    const bouton = document.createElement("button");
    bouton.type = "button";

    // Gestion du stock
    if (produit.stock === 0) {
        bouton.textContent = "Épuisé";
        bouton.disabled = true;
    } else {
        bouton.textContent = "Ajouter au panier";
        bouton.disabled = false;
    }

    // Assemblage de la carte
    carte.append(titre, prix, bouton);

    // Retourner la carte
    return carte;
}