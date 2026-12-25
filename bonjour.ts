type Produit = {
  readonly id: number;
  nom: string;
  prix: number;
  stock: number;
  image?: String;
};

const boubou: Produit = { id: 1, nom: "", prix: 0, stock: 0 };
// boubou.nom = "mouss";

// console.log(boubou);

// function saluer(prenom: string, nom?: string): string {
//   return nom ? `Bonjour je m'appele ${prenom} ${nom}` : `bonjour  je m'appele  ${prenom}`;
// }

// console.log(saluer("bamba"));

const catalogue: Produit[] = [
  { id: 1, nom: "Boubou brodé", prix: 25000, stock: 8 },
  { id: 2, nom: "Sac en wax", prix: 9500, stock: 4 },
  { id: 3, nom: "Panier tressé", prix: 6000, stock: 0 },
];

const [pm, sc] = [catalogue[1]["id"], catalogue[1]["nom"]];
const { nom, prix } = boubou;

console.log(pm, sc, nom, prix);

const panier = ["produit"];
const nouveauPanier = [...panier, "sandale"];
console.log(nouveauPanier);

const enPromo: Produit = { ...boubou, prix: 300 };
console.log(enPromo);

// type categoris = "vetements" | "chaussures" | "accessoires" | "maison";

// let c: categoris = "vetements";

// const produits: produit[] = [
//   { id: 1, nom: "Boubou brodé", prix: 25000, stock: 8 },
//   { id: 2, nom: "mok", prix: 500000, stock: 8 },
// ];
// const trouve = produits.find((p) => p.prix > 50000);

// if (trouve) {
//   console.log(trouve.nom);
// }
// const nom = trouve?.nom ?? "aucun produit";

const btnClick = document.querySelector<HTMLButtonElement>("#btnClick");
const inputChamp = document.querySelector<HTMLInputElement>("#inputChamp");

btnClick?.addEventListener("click", () => {
  const nomRecupere = inputChamp?.value;
  if (nomRecupere) {
    console.log(nomRecupere);
    if (nomRecupere) {
      inputChamp.value = "";
    }
  }
});

inputChamp?.addEventListener("input", (e) => {
  const cible = e.target;
  if (cible instanceof HTMLInputElement) {
    console.log(cible.value);
  }
});

const div = document.querySelector<HTMLDivElement>("#div");

btnClick?.addEventListener("click", () => {
  const valeurSaisie = inputChamp?.value;
  if (div && valeurSaisie) {
    const nouveauTitre = document.createElement("h1");
    nouveauTitre.textContent = valeurSaisie;
    div.appendChild(nouveauTitre);
    if (inputChamp) {
      inputChamp.value = "";
    }
  }
});

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`voici l'erreur {element}`);
  }
  return element;
}

const zone = trouver<HTMLButtonElement>("#btnClick");
console.log(zone);

function saluer(nom: string, titre?: string): string {
  return titre ? `Bonjour ${titre} ${nom}` : `Bonjour ${nom}`;
}

console.log(saluer("titre", "nom"));
// console.log(saluer("nom san s titre"));
