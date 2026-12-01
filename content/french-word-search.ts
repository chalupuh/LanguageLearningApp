export const wordSearchLevels = ["A1–A2", "B1–B2"] as const;
export const wordSearchTopics = ["Food", "Travel"] as const;
export type WordSearchLevel = typeof wordSearchLevels[number];
export type WordSearchTopic = typeof wordSearchTopics[number];
export type WordSearchEntry = readonly [word: string, description: string];

// Keep the order and spelling of the version 1 packs stable for saved rounds.
export const wordSearchPacks: Record<WordSearchLevel, Record<WordSearchTopic, readonly WordSearchEntry[]>> = {
 "A1–A2": {
  Food: [
   ["café", "Une boisson chaude, souvent servie le matin."],
   ["sucre", "On en met dans le café pour le rendre plus doux."],
   ["pêche", "Un fruit d’été avec un noyau et une peau douce."],
   ["légume", "La carotte ou le poireau, par exemple."],
   ["soupe", "Un plat liquide qu’on mange avec une cuillère."],
   ["farine", "La poudre blanche qu’on utilise pour faire du pain."],
   ["fromage", "Un aliment fait avec du lait, comme le camembert."],
   ["goûter", "Manger un peu pour découvrir le goût."],
   ["beurre", "On en met sur une tartine."],
   ["recette", "Les étapes à suivre pour préparer un plat."],
  ],
  Travel: [
   ["gare", "Le lieu où l’on prend le train."],
   ["billet", "Il permet de prendre le train ou l’avion."],
   ["valise", "On y range ses vêtements avant un voyage."],
   ["hôtel", "On peut y dormir quand on voyage."],
   ["départ", "Le moment où le train quitte la gare."],
   ["quai", "L’endroit où l’on attend le train le long des voies."],
   ["plage", "Un lieu au bord de la mer, souvent avec du sable."],
   ["passeport", "Un document d’identité pour voyager à l’étranger."],
   ["métro", "Un train de ville qui passe souvent sous la rue."],
   ["séjour", "Le temps qu’on passe dans un lieu pendant un voyage."],
  ],
 },
 "B1–B2": {
  Food: [
   ["dégustation", "Le fait de goûter un produit en prêtant attention à ses saveurs."],
   ["assaisonner", "Ajouter du sel, des épices ou des herbes pour relever le goût."],
   ["mijoter", "Cuire lentement à feu doux, souvent dans une sauce."],
   ["onctueux", "Qui a une texture lisse, douce et crémeuse."],
   ["garniture", "Ce qui accompagne ou complète le plat principal."],
   ["doré", "Qui a pris une couleur jaune-brun pendant la cuisson."],
   ["émincer", "Couper un aliment en tranches très fines."],
   ["marinade", "Un liquide aromatisé dans lequel on laisse reposer un aliment."],
   ["réduction", "Une sauce concentrée en laissant une partie du liquide s’évaporer."],
   ["consistance", "La façon dont un aliment tient ou se sent en bouche, du liquide au ferme."],
   ["levure", "Ce qui fait gonfler une pâte en produisant du gaz."],
   ["caraméliser", "Faire brunir du sucre en le chauffant."],
  ],
  Travel: [
   ["itinéraire", "Le trajet prévu pour aller d’un point à un autre."],
   ["escale", "Un arrêt intermédiaire pendant un voyage, notamment en avion."],
   ["embarquer", "Monter à bord d’un avion ou d’un bateau."],
   ["déviation", "Un autre trajet imposé quand la route habituelle est fermée."],
   ["destination", "Le lieu où l’on compte arriver au terme du voyage."],
   ["imprévu", "Un événement auquel on ne s’attendait pas et qui change les plans."],
   ["couchette", "Un petit lit dans un train de nuit ou un bateau."],
   ["excursion", "Une sortie de courte durée pour découvrir un lieu."],
   ["navette", "Un véhicule qui fait régulièrement l’aller-retour entre deux lieux."],
   ["reporter", "Déplacer un départ ou une réservation à une date plus tardive."],
   ["frontière", "La limite entre deux pays ou territoires."],
   ["supplément", "La somme à payer en plus du tarif de départ."],
  ],
 },
};
