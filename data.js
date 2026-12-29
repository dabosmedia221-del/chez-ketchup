// Données officielles de démonstration — Chez Ketchup (Boucher Ketchup)
// Les 5 premiers plats utilisent les tarifs publics relevés sur Dakar à Table.
// Les autres articles sont signalés « À confirmer » pour que le restaurant valide ses prix exacts.
window.RESTAURANT_DATA = {
  brand: "Chez Ketchup",
  subtitle: "Boucher Ketchup · Dibiterie & Fast-food",
  cityBadge: "Ouest-Foire, Dakar",
  address: "Ouest-Foire (Cité Alia Diène), Dakar, Sénégal",
  serviceNote: "Sur place, à emporter & livraison à Dakar",
  mapsUrl: "https://maps.google.com/?q=Cit%C3%A9+Alia+Di%C3%A8ne,Ouest-Foire,Dakar,Senegal",
  primaryWhatsapp: "221711181960",
  hours: [
    { days: "Mardi & Mercredi", time: "08h00 – 02h00" },
    { days: "Jeudi", time: "08h00 – 00h00" },
    { days: "Vendredi & Samedi", time: "Ouvert 24h/24", highlight: true },
    { days: "Dimanche & Lundi", time: "Fermé" }
  ],
  phones: [
    {
      number: "+221 71 118 19 60",
      digits: "221711181960",
      label: "Ligne 1 · Commandes & WhatsApp",
      shortLabel: "Commandes & WhatsApp",
      whatsapp: true
    },
    {
      number: "+221 78 146 90 90",
      digits: "221781469090",
      label: "Ligne 2 · Appels & Livraison",
      shortLabel: "Appels & Livraison",
      whatsapp: false
    },
    {
      number: "+221 78 828 98 79",
      digits: "221788289879",
      label: "Ligne 3 · Accueil & WhatsApp",
      shortLabel: "Accueil & WhatsApp",
      whatsapp: true
    }
  ],
  socials: [
    {
      name: "TikTok — Boucher Ketchup Officiel",
      description: "Suivez les grillades du jour et l'ambiance en vidéo",
      url: "https://www.tiktok.com/search?q=Boucher%20Ketchup",
      kind: "tiktok"
    },
    {
      name: "YouTube — Restaurant Chez Ketchup",
      description: "Lives, moments forts et visites à Ouest-Foire",
      url: "https://www.youtube.com/results?search_query=Restaurant+Chez+Ketchup+Dakar",
      kind: "youtube"
    }
  ],
  services: [
    {
      title: "Livraison à Dakar",
      description: "Expédié bien chaud depuis Ouest-Foire vers votre quartier (Grand Yoff, Cité Mixta, Parcelles…)."
    },
    {
      title: "Retrait rapide au comptoir",
      description: "Commandez sur WhatsApp avant d'arriver et récupérez votre sac sans attendre."
    },
    {
      title: "Plateaux & commandes de groupe",
      description: "Soirées, matchs ou repas de famille : préparez votre commande au kilo (dibi, poulet, tacos)."
    }
  ],
  categories: [
    { id: "all", label: "Tout" },
    { id: "dibi", label: "Dibi & Grillades" },
    { id: "fastfood", label: "Tacos & Burgers" },
    { id: "sides", label: "Accompagnements" },
    { id: "drinks", label: "Boissons" }
  ],
  menu: [
    // Tarifs vérifiés (Dakar à Table)
    {
      id: "dibi-250",
      category: "dibi",
      name: "Dibi aux oignons",
      portion: "Portion 250 g",
      description: "Viande de mouton grillée au feu de bois, oignons caramélisés et moutarde.",
      price: 2500,
      verified: true,
      image: "images/dish_dibi_oignons.jpg",
      featured: true,
      badge: "Classique"
    },
    {
      id: "dibi-500",
      category: "dibi",
      name: "Dibi aux oignons",
      portion: "Portion 500 g",
      description: "Le format idéal à partager ou pour les gros appétits.",
      price: 5000,
      verified: true,
      image: "images/dish_dibi_oignons.jpg",
      featured: true,
      badge: "Populaire"
    },
    {
      id: "dibi-1kg",
      category: "dibi",
      name: "Dibi aux oignons",
      portion: "Grand format 1 kg",
      description: "Pour la famille, les amis et les soirées à Dakar.",
      price: 10000,
      verified: true,
      image: "images/dish_dibi_oignons.jpg",
      featured: false,
      badge: "À partager"
    },
    {
      id: "tacos",
      category: "fastfood",
      name: "Tacos",
      portion: "Portion simple",
      description: "Galette grillée, viande marinée, fromage fondant, frites et sauce maison.",
      price: 3000,
      verified: true,
      image: "images/dish_tacos.jpg",
      featured: true,
      badge: "Best-seller"
    },
    {
      id: "burger",
      category: "fastfood",
      name: "Burger",
      portion: "Portion simple",
      description: "Steak grillé sur braise, cheddar fondant, salade fraîche et pain toasté.",
      price: 2500,
      verified: true,
      image: "images/dish_burger.jpg",
      featured: false,
      badge: "Fait minute"
    },
    // Catégories complémentaires (à confirmer avec le restaurant)
    {
      id: "poulet-braise",
      category: "dibi",
      name: "Poulet braisé aux oignons",
      portion: "Demi-poulet ou entier",
      description: "Poulet mariné puis grillé sur braise avec frites et sauce piment maison.",
      price: null,
      verified: false,
      image: "images/dish_poulet_braise.jpg",
      featured: false,
      badge: "À confirmer"
    },
    {
      id: "menu-burger-frites",
      category: "fastfood",
      name: "Menu Burger + Frites",
      portion: "Formule complète",
      description: "Burger maison accompagné d'une portion de frites dorées et d'une boisson fraîche.",
      price: null,
      verified: false,
      image: "images/dish_burger.jpg",
      featured: false,
      badge: "À confirmer"
    },
    {
      id: "frites-maison",
      category: "sides",
      name: "Portion de frites",
      portion: "Accompagnement chaud",
      description: "Frites croustillantes dorées à la minute, parfaites avec votre dibi ou burger.",
      price: null,
      verified: false,
      image: "images/dish_poulet_braise.jpg",
      featured: false,
      badge: "À confirmer"
    },
    {
      id: "sauce-pain",
      category: "sides",
      name: "Pain frais & sauce maison",
      portion: "Supplément",
      description: "Pain chaud, moutarde, oignons grillés et sauce pimentée de Chez Ketchup.",
      price: null,
      verified: false,
      image: "images/dish_dibi_oignons.jpg",
      featured: false,
      badge: "À confirmer"
    },
    {
      id: "jus-bissap",
      category: "drinks",
      name: "Jus de Bissap frais",
      portion: "Bouteille individuelle",
      description: "Infusion glacée de fleurs d'hibiscus légèrement mentholée.",
      price: null,
      verified: false,
      image: "images/dish_boissons_locales.jpg",
      featured: false,
      badge: "À confirmer"
    },
    {
      id: "jus-gnamakoudji",
      category: "drinks",
      name: "Jus de Gnamakoudji",
      portion: "Bouteille individuelle",
      description: "Jus de gingembre frais et citronné, bien relevé et rafraîchissant.",
      price: null,
      verified: false,
      image: "images/dish_boissons_locales.jpg",
      featured: false,
      badge: "À confirmer"
    },
    {
      id: "boissons-fraiches",
      category: "drinks",
      name: "Sodas & Eau fraîche",
      portion: "Canette ou bouteille",
      description: "Boissons gazeuses bien fraîches et eau minérale pour accompagner le repas.",
      price: null,
      verified: false,
      image: "images/dish_boissons_locales.jpg",
      featured: false,
      badge: "À confirmer"
    }
  ]
};
