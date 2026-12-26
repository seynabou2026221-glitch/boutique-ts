import "./style.css";
import { catalogue } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
import { ajouterAuPanier, retirerDuPanier, nombreArticles, totalPanier } from "./panier.ts";
import type { LignePanier, Produit } from "./types.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
    const element = document.querySelector<T>(selecteur);
    if (!element) {
        throw new Error("Élément " + selecteur + " introuvable : vérifiez index.html");
    }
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

function afficherCatalogue(): void {
    const recherche = champRecherche.value.trim().toLocaleLowerCase();
    const categorie = filtreCategorie.value;
    const produits = catalogue.filter((produit) =>
        produit.nom.toLocaleLowerCase().includes(recherche) &&
        (categorie === "toutes" || produit.categorie === categorie)
    );
    zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
    const item = document.createElement("li");
    item.append(
        document.createTextNode(
            ligne.quantite + " x " + ligne.produit.nom + " : " +
            formatPrix(ligne.produit.prix * ligne.quantite) + " "
        )
    );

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
