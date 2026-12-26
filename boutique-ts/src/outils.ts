const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function formaterPrix(montant: number): string {
  return `${montant.toLocaleString("fr-FR")} F CFA`;
}

export function formaterCompteurArticles(nombre: number): string {
  return `Panier : ${nombre} article(s)`;
}
