/* ==========================================================================
   ONERA — English / French switch
   The page is written in English. In French mode every visible text node and
   a few attributes are swapped using the FR dictionary below (keyed by the
   exact English text). A MutationObserver keeps text that JavaScript updates
   later (puzzle status, form errors, results...) translated too.
   To translate something new: add  'English text': 'Texte français'  to FR.
   ========================================================================== */
(() => {
  const FR = {
    // header / nav
    'Skip to content': 'Aller au contenu',
    'Why ONERA': 'Pourquoi ONERA',
    'Services': 'Services',
    'How We Work': 'Notre méthode',
    'Contact': 'Contact',
    'Work With Us': 'Travaillons ensemble',
    'WhatsApp Quick Chat': 'Discuter sur WhatsApp',
    'ONERA — back to top': 'ONERA — retour en haut',
    'Primary': 'Principal',
    'Open menu': 'Ouvrir le menu',
    'Close menu': 'Fermer le menu',
    'Mobile': 'Mobile',
    'Language': 'Langue',

    // hero
    'The Business Execution Partner': 'Le partenaire qui fait avancer votre business',
    'You Build the Product.': 'Vous créez le produit.',
    'We Handle Everything Else.': 'On s’occupe du reste.',
    'Add the missing piece': 'Ajouter la pièce manquante',
    'Put ONERA back': 'Remettre ONERA',
    'Remove ONERA': 'Retirer ONERA',
    'Connecting…': 'Connexion…',
    'Your brand, your website, your marketing and the systems that run it all, built and managed by one team. You stay focused on what you make. We make sure everything around it works.':
      'Votre marque, votre site, votre marketing et les systèmes qui font tout tourner, conçus et gérés par une seule équipe. Vous restez concentré sur ce que vous créez. On s’assure que tout le reste fonctionne.',
    'Book a Free Call': 'Réserver un appel gratuit',
    'Product': 'Produit',
    'Brand': 'Marque',
    'Marketing': 'Marketing',
    'Web': 'Web',
    'AI Systems': 'Systèmes IA',

    // audience marquee
    'Built for': 'Pensé pour',
    'Who we work with': 'Nos clients',
    'Skincare & cosmetics': 'Cosmétiques & soins',
    'Apparel': 'Prêt-à-porter',
    'Leather goods': 'Maroquinerie',
    'Food products': 'Produits alimentaires',
    'Aesthetic clinics': 'Cliniques esthétiques',
    'Dental offices': 'Cabinets dentaires',
    'Sports centers': 'Centres sportifs',
    'Boutique consultants': 'Consultants indépendants',
    'Remote & international brands': 'Marques internationales',

    // everything else
    'Everything Else': 'Tout le reste',
    'Your product is ready.': 'Votre produit est prêt.',
    'Everything around it is holding you back.': 'C’est tout le reste qui vous freine.',
    'Most founders spend more time fixing their logo, chasing DMs and posting on social than improving what they sell. Those four pieces decide whether a great product becomes a real business.':
      'La plupart des fondateurs passent plus de temps à retoucher leur logo, répondre aux messages et publier sur les réseaux qu’à améliorer ce qu’ils vendent. Ces quatre pièces décident si un bon produit devient une vraie entreprise.',
    'ONERA handles all four': 'ONERA gère les quatre',
    ', built as one connected system around your product, so your business finally runs the way it should.':
      ', pensées comme un seul système connecté autour de votre produit, pour que votre entreprise tourne enfin comme elle le devrait.',
    'See how we handle each piece': 'Voir comment on gère chaque pièce',
    'Your business': 'Votre entreprise',
    'Doing it alone': 'Seul',
    'With ONERA': 'Avec ONERA',
    'Compare doing it alone with ONERA': 'Comparer : seul ou avec ONERA',
    // Work: 02 Websites
    'Click to scroll it yourself': 'Cliquez pour faire défiler',
    'Scroll each site right here, switch to the phone view, or try what it does: fill a bag, track a parcel, book a class.': 'Faites défiler chaque site ici même, passez en vue mobile ou testez ce qu’il fait : remplir un panier, suivre un colis, réserver un cours.',
    '4 websites · pick one to explore': '4 sites · choisissez-en un',
    'Website projects': 'Projets de sites web',
    'Taakit Cosmetics · demo website': 'Taakit Cosmetics · site de démonstration',
    'Arxion Logistics · demo website': 'Arxion Logistics · site de démonstration',
    'Etlala Store · demo website': 'Etlala Store · site de démonstration',
    'Zenox Fitness Center · demo website': 'Zenox Fitness Center · site de démonstration',
    'Preview size': 'Taille d’aperçu',
    'Desktop view': 'Vue ordinateur',
    'Mobile view': 'Vue mobile',
    'Jump to a part of the site': 'Aller à une partie du site',
    'What’s built in': 'Ce qui est inclus',
    'Measured, not promised': 'Mesuré, pas promis',
    'Accessibility': 'Accessibilité',
    'Best practices': 'Bonnes pratiques',
    'SEO': 'SEO',
    'Google Lighthouse, mobile test. SEO measured without the demo’s no-index tag.': 'Google Lighthouse, test mobile. SEO mesuré sans la balise no-index de la démo.',
    'Online store': 'Boutique en ligne',
    'Corporate site': 'Site corporate',
    'Membership site': 'Site d’abonnement',
    'Open the live site': 'Ouvrir le site en ligne',
    'See its brand': 'Voir sa marque',
    'Home': 'Accueil',
    'Shop': 'Boutique',
    'Ritual': 'Rituel',
    'Ingredients': 'Ingrédients',
    'Story': 'Histoire',
    'Lookbook': 'Lookbook',
    'Instant quote': 'Devis instantané',
    'About': 'À propos',
    'Programs': 'Programmes',
    'Classes': 'Cours',
    'Membership': 'Abonnements',
    'Free trial': 'Essai gratuit',
    'Try: Bag': 'Essayer : panier',
    'Try: Live tracking': 'Essayer : suivi en direct',
    'Try: Class booking': 'Essayer : réservation de cours',
    'Shop by routine': 'Acheter par routine',
    'Filter the range by cleanse, treat, moisturise or gift sets.': 'Filtrer la gamme : nettoyer, traiter, hydrater ou coffrets cadeaux.',
    'A bag that remembers': 'Un panier qui se souvient',
    'Saved between visits, with a free-delivery progress bar.': 'Conservé entre les visites, avec une barre vers la livraison offerte.',
    'Newsletter sign-up': 'Inscription à la newsletter',
    'A welcome offer that grows your customer list.': 'Une offre de bienvenue qui fait grandir votre liste de clients.',
    'Live shipment tracking': 'Suivi des envois en direct',
    'Customers see where their parcel is, step by step.': 'Les clients voient où en est leur colis, étape par étape.',
    'Instant quote estimate': 'Estimation de devis instantanée',
    'A price range in seconds, then the request reaches your sales team.': 'Une fourchette de prix en quelques secondes, puis la demande arrive à votre équipe commerciale.',
    'Proof up front': 'Des preuves dès l’accueil',
    'Key figures, services and client quotes on the first scroll.': 'Chiffres clés, services et avis clients dès le premier défilement.',
    'Sizes, colours, filters': 'Tailles, couleurs, filtres',
    'Pick a size and colour right from the product card.': 'Choisir taille et couleur directement depuis la fiche produit.',
    'Wishlist': 'Liste d’envies',
    'Shoppers save favourites and come back for them.': 'Les clientes enregistrent leurs coups de cœur et reviennent les acheter.',
    'Bag with free-delivery bar': 'Panier avec barre de livraison offerte',
    'Nudges every order towards the free-delivery threshold.': 'Pousse chaque commande vers le seuil de livraison offerte.',
    'Class timetable & booking': 'Planning des cours & réservation',
    'Pick a day, book a spot, see how many are left.': 'Choisir un jour, réserver une place, voir combien il en reste.',
    'Monthly or yearly plans': 'Formules mensuelles ou annuelles',
    'A billing switch that shows the yearly saving.': 'Un sélecteur qui affiche l’économie à l’année.',
    'Free-trial sign-up': 'Inscription à l’essai gratuit',
    'Turns visitors into first-week members.': 'Transforme les visiteurs en membres dès la première semaine.',
    'A calm, premium store where the products sell themselves: shop by routine, a bag that remembers, checkout in a few taps.': 'Une boutique premium et apaisante où les produits se vendent seuls : achat par routine, panier qui se souvient, commande en quelques gestes.',
    'A corporate site that does real work: customers track a shipment and price a delivery before they ever pick up the phone.': 'Un site corporate qui travaille vraiment : les clients suivent un envoi et chiffrent une livraison avant même de décrocher le téléphone.',
    'A boutique that feels like the brand: soft, editorial, and built to turn browsing into a full bag.': 'Une boutique à l’image de la marque : douce, éditoriale, et pensée pour transformer la visite en panier rempli.',
    'A gym site that fills classes: timetable, booking and membership plans in one place, on any phone.': 'Un site de salle qui remplit les cours : planning, réservation et abonnements au même endroit, sur tous les téléphones.',
    'Every website comes with': 'Chaque site inclut',
    'Domain & hosting': 'Domaine & hébergement',
    'SSL & security': 'SSL & sécurité',
    'Google Business Profile': 'Fiche Google Business',
    'Visitor analytics': 'Statistiques de visite',
    'Forms to email & WhatsApp': 'Formulaires vers e-mail & WhatsApp',
    'Fast on mobile': 'Rapide sur mobile',
    'Demo websites use example products, prices and shipments. Concept projects are self-initiated studio work.': 'Les sites de démonstration utilisent des produits, prix et envois d’exemple. Les projets « concept » sont des travaux d’initiative du studio.',
    // Work: brand identity stage
    'Pick a brand: logo, colours, type and real-world mockups, then open its full guidelines or the website we built on it.': 'Choisissez une marque : logo, couleurs, typographie et mises en situation, puis ouvrez sa charte complète ou le site que nous avons construit dessus.',
    'Brand identity projects': 'Projets d’identité de marque',
    'Brand identity': 'Identité de marque',
    'Concept': 'Concept',
    '· concept': '· concept',
    'View guidelines': 'Voir la charte',
    '4 brands · pick one to explore': '4 marques · choisissez-en une',
    'Skincare': 'Soins', 'Logistics · concept': 'Logistique · concept', 'Fashion · concept': 'Mode · concept', 'Fitness': 'Fitness',
    'Not handled': 'Pas géré',
    'Brand summary': 'Synthèse de marque', 'Applications': 'Applications', 'Corporate assets': 'Supports corporate',
    'Visual elements': 'Éléments visuels', 'Photography': 'Photographie', 'Brand system': 'Système de marque', 'Thank you': 'Merci',
    'Logo': 'Logo',
    'Palette': 'Palette',
    'Secondary': 'Secondaire',
    'Tertiary': 'Tertiaire',
    'Core values': 'Valeurs',
    'Open full guidelines': 'Ouvrir la charte complète',
    'See the live website': 'Voir le site en ligne',
    'Natural skincare · online store': 'Soins naturels · boutique en ligne',
    'Freight & delivery · corporate site': 'Fret & livraison · site corporate',
    'Women’s fashion · online store': 'Mode femme · boutique en ligne',
    'Gym & coaching · membership site': 'Salle de sport & coaching · site d’abonnement',
    'Premium skincare that feels within reach: a botanical mark, a calm sage palette and packaging that sells from the shelf.': 'Des soins premium à portée de main : un emblème botanique, une palette sauge apaisante et un packaging qui vend depuis le rayon.',
    'Logistics that looks as reliable as it runs: a bold red A-mark built to read from across a loading yard, on trucks, boxes and badges.': 'Une logistique qui inspire autant confiance qu’elle fonctionne : un A rouge affirmé, lisible d’un bout à l’autre du quai, sur camions, cartons et badges.',
    'Everyday elegance, made accessible: a crowned script E, soft rose tones and packaging made to be unboxed on camera.': 'L’élégance au quotidien, accessible : un E calligraphié couronné, des tons rose poudré et un packaging pensé pour l’unboxing.',
    'A training brand with energy you can feel: electric lime on deep black, a sharp Z-mark, from the storefront to the protein tub.': 'Une marque d’entraînement pleine d’énergie : vert citron électrique sur noir profond, un Z tranchant, de la façade au pot de protéines.',
    'Confidence': 'Confiance', 'Innovation': 'Innovation', 'Authenticity': 'Authenticité', 'Quality': 'Qualité', 'Inclusivity': 'Inclusivité',
    'Precision': 'Précision', 'Reliability': 'Fiabilité', 'Efficiency': 'Efficacité', 'Collaboration': 'Collaboration', 'Forward-thinking': 'Vision d’avenir',
    'Creative': 'Créative', 'Accurate': 'Précise', 'Inclusive': 'Inclusive', 'Bold': 'Audacieuse', 'Reliable': 'Fiable',
    'Strength': 'Force', 'Performance': 'Performance', 'Community': 'Communauté',
    'Concept projects are self-initiated studio work, not commissioned clients. Demo websites use example products and prices.': 'Les projets « concept » sont des travaux d’initiative du studio, pas des commandes clients. Les sites de démonstration utilisent des produits et prix d’exemple.',
    // "Why ONERA" illustrations (notification mockups)
    'You, wearing every hat.': 'Vous, sur tous les fronts.',
    'You make the product. We run the rest.': 'Vous faites le produit. On gère le reste.',
    'now': 'maintenant', 'Customer': 'Client', 'Orders': 'Commandes', 'Reminder': 'Rappel', 'Printer': 'Imprimeur', 'Google profile': 'Profil Google', 'Mon': 'lun.', '2d': '2 j', '1h': '1 h', '2m': '2 min', '5m': '5 min', '9m': '9 min', '12m': '12 min', '20m': '20 min',
    '23 unread messages': '23 messages non lus',
    '“Is this still available? Price??”': '« C’est encore dispo ? Le prix ?? »',
    'Where is my order? It’s been 5 days.': 'Où est ma commande ? Ça fait 5 jours.',
    'Your ad was rejected': 'Votre publicité a été refusée',
    'Fix the issues to keep it running.': 'Corrigez les problèmes pour la relancer.',
    'New 2-star review': 'Nouvel avis 2 étoiles',
    '“Nobody answered my call.”': '« Personne n’a répondu à mon appel. »',
    'Post something today': 'Publiez quelque chose aujourd’hui',
    'You haven’t posted in 9 days.': 'Rien publié depuis 9 jours.',
    'Packaging order on hold': 'Commande d’emballages en attente',
    'We still need your logo file.': 'Il nous manque toujours votre logo.',
    '3 orders not shipped yet': '3 commandes pas encore expédiées',
    'Customers are waiting for tracking.': 'Les clients attendent leur suivi.',
    'Running for you': 'Tourne pour vous',
    'Order #1042 confirmed': 'Commande n°1042 confirmée',
    'Customer updated on WhatsApp, automatically.': 'Client informé sur WhatsApp, automatiquement.',
    'New lead from your website': 'Nouveau contact depuis votre site',
    'Sara, 3 gift boxes. Added to your customer list.': 'Sara, 3 coffrets cadeaux. Ajoutée à votre liste clients.',
    'Friday’s post is scheduled': 'La publication de vendredi est programmée',
    'Instagram & Facebook, 6 pm.': 'Instagram et Facebook, 18 h.',
    'Your weekly report is ready': 'Votre rapport de la semaine est prêt',
    'Sales up 32%. 148 messages answered for you.': 'Ventes +32 %. 148 messages traités pour vous.',
    'Packaging files are ready': 'Les fichiers d’emballage sont prêts',
    'Print-ready, sent to your printer.': 'Prêts à imprimer, envoyés à votre imprimeur.',
    'Kit ready': 'Kit prêt', 'Running 24/7': 'Actif 24h/24', '3 posts scheduled': '3 publications programmées',
    'You built this': 'Votre création',
    'DIY logo, inconsistent look': 'Logo fait maison, image incohérente',
    'Posting when there\'s time': 'Publications quand il reste du temps',
    'Orders lost in DMs': 'Commandes perdues dans les messages',
    'Replying to every message by hand': 'Chaque message traité à la main',
    'A brand people trust on sight': 'Une marque qui inspire confiance au premier regard',
    'A steady flow of new customers': 'Un flux régulier de nouveaux clients',
    'A store that sells 24/7': 'Une boutique qui vend 24h/24',
    'Confirmations and follow-ups on autopilot': 'Confirmations et relances automatiques',
    '4 pieces missing': '4 pièces manquantes',
    'Founder doing everything': 'Le fondateur fait tout',
    'Every piece handled': 'Chaque pièce est gérée',
    'Founder focused on product': 'Le fondateur se concentre sur son produit',

    // dashboard demo (the rest of its text lives in hub.js)
    'Watch it work': 'Voyez-le en action',
    '03 · CRM & internal systems': '03 · CRM & outils internes',
    'Your whole business on one screen.': 'Toute votre entreprise sur un seul écran.',
    'We connect the tools you already use, so one event updates everything. Pick a business like yours.': 'Nous connectons les outils que vous utilisez déjà : un seul événement met tout à jour. Choisissez une entreprise comme la vôtre.',
    'Use something else? We connect almost any tool.': 'Vous utilisez autre chose ? On connecte presque tous les outils.',
    'Build a system like this for me': 'Créez-moi un système comme ça',

    // "Be the customer" demo (the rest of its text lives in flow.js)
    '02 · Workflow automation': '02 · Automatisation',
    'Now be the customer.': 'Maintenant, soyez le client.',
    'Place a pretend order and watch five jobs get done. Nobody lifts a finger.': 'Passez une fausse commande et regardez cinq tâches se faire. Sans que personne ne lève le petit doigt.',
    'You buy something': 'Vous achetez',
    'Type of business': 'Type d’entreprise',
    'Store': 'Boutique',
    'Clinic': 'Clinique',
    'Your first name': 'Votre prénom',
    'Just a demo. Nothing is charged or sent.': 'Simple démo. Rien n’est débité ni envoyé.',
    'The system does the work': 'Le système s’occupe de tout',
    'Run it again': 'Recommencer',
    'Build mine': 'Je veux le mien',
    'Everyone gets the message': 'Tout le monde est prévenu',
    'The customer’s WhatsApp': 'Le WhatsApp du client',
    'The owner’s phone': 'Le téléphone du patron',

    // Nora, the AI receptionist
    'We couldn’t confirm you’re a person. Please try again.': 'Nous n’avons pas pu confirmer que vous êtes une personne. Réessayez.',
    'You’ve had your calls with Nora today. Send us a message below.': 'Vous avez déjà appelé Nora aujourd’hui. Écrivez-nous ci-dessous.',
    'Please wait a few minutes before calling again.': 'Merci de patienter quelques minutes avant de rappeler.',
    'Call ended after 20 seconds of silence': 'Appel terminé après 20 secondes de silence',
    'Try it live': 'Essayez en direct',
    '01 · AI assistant & phone receptionist': '01 · Assistant IA & réceptionniste téléphonique',
    'Meet Nora. Go on, call her.': 'Voici Nora. Allez-y, appelez-la.',
    'Slowing them down': 'Ce qui bloque',
    'Best fit': 'Service adapté',
    'Good time to call': 'Meilleur moment pour l’appel',
    'Your email': 'Votre email',
    'Want a Nora for your business?': 'Envie d’une Nora pour votre entreprise ?',
    'Language of the call': 'Langue de l’appel',
    'Nora, ONERA’s AI receptionist': 'Nora, la réceptionniste IA d’ONERA',
    'AI receptionist': 'Réceptionniste IA',
    'ONERA front desk': 'Accueil ONERA',
    'Available now': 'Disponible maintenant',
    'Type to Nora': 'Écrire à Nora',
    'Type your email or a message': 'Votre email ou un message',
    'Call again': 'Rappeler',
    'Mute': 'Muet',
    'Type': 'Écrire',
    'End': 'Raccrocher',
    'Calling…': 'Appel en cours…',
    'Nora is talking': 'Nora parle',
    'Listening': 'Nora écoute',
    'Thinking…': 'Nora réfléchit…',
    'You are muted': 'Micro coupé',
    'Call ended': 'Appel terminé',
    'Three minutes reached': 'Fin des trois minutes',
    'Please allow the microphone, then try again': 'Autorisez le micro, puis réessayez',
    'Nora can’t pick up right now. Send us a message below.': 'Nora n’est pas disponible. Écrivez-nous ci-dessous.',
    'The call dropped. Please try again.': 'L’appel a été coupé. Réessayez.',
    'Nora is busy today. Send us a message below.': 'Nora est très demandée aujourd’hui. Écrivez-nous ci-dessous.',
    'Sent to our team. We’ll be in touch.': 'Transmis à notre équipe. On vous recontacte.',
    'Leave your email and our team will follow up.': 'Laissez votre email, notre équipe vous recontacte.',
    'Please check the email address.': 'Vérifiez l’adresse email.',
    'We couldn’t send that. Please use the form below.': 'Envoi impossible. Utilisez le formulaire ci-dessous.',
    'Privacy': 'Confidentialité',
    'Book a free call': 'Réservez un appel gratuit',
    'Name': 'Nom',
    'Business': 'Entreprise',
    'Send': 'Envoyer',
    'This is live. Tap the green button, say hello, and watch your details land in the system while you talk.': 'C’est en direct. Touchez le bouton vert, dites bonjour et regardez vos infos arriver dans le système pendant que vous parlez.',
    'You talk': 'Vous parlez',
    'Try saying': 'Essayez de dire',
    '“Hi Nora, I run a clothing shop.”': '« Bonjour Nora, j’ai une boutique de vêtements. »',
    '“Customers message me all night.”': '« Mes clients m’écrivent toute la nuit. »',
    '“Could you answer my calls too?”': '« Tu peux répondre à mes appels aussi ? »',
    'Hi! Talk to me': 'Bonjour ! Parlez-moi',
    'Tap to talk': 'Touchez pour parler',
    'Start here,': 'Commencez ici,',
    'she picks up': 'elle décroche',
    'Your system fills itself': 'Ça se remplit tout seul',
    'New customer': 'Nouveau client',
    'Example': 'Exemple',
    'Receiving…': 'Réception…',
    'Waiting': 'En attente',
    'Saved': 'Enregistré',
    'Flower shop': 'Fleuriste',
    'Missed calls on weekends': 'Appels manqués le week-end',
    'Tomorrow morning': 'Demain matin',

    // services
    'Our Work': 'Réalisations',
    'Social media & content': 'Réseaux sociaux & contenu',
    'AI Automation': 'Automatisation IA',
    'Logo, colours & typography': 'Logo, couleurs & typographie',
    'Packaging & labels': 'Packaging & étiquettes',
    'Guidelines & social templates': 'Charte & modèles réseaux sociaux',
    'Speed, SEO, hosting & email': 'Vitesse, SEO, hébergement & email',
    'AI receptionist, day and night': 'Réceptionniste IA, jour et nuit',
    'Orders & bookings handled for you': 'Commandes & réservations gérées pour vous',
    'Your whole business on one screen': 'Toute votre entreprise sur un écran',
    'Meta & Google ads': 'Publicités Meta & Google',
    'Local SEO & Google profile': 'SEO local & fiche Google',
    'New customers': 'Nouveaux clients',
    'See our brands': 'Voir nos marques',
    'See the websites': 'Voir les sites',
    'Ask us about it': 'Parlons-en',
    'Tell us what you\'re building and where you\'re stuck. We\'ll call you with a clear plan, whether that\'s a full launch or a single piece.':
      'Dites-nous ce que vous construisez et ce qui vous bloque. Nous vous appelons avec un plan clair, pour un lancement complet ou une seule pièce.',
    'Four pieces.': 'Quatre pièces.',
    'One team handling all of them.': 'Une seule équipe pour tout gérer.',
    'One team.': 'Une seule équipe.',
    'Take one piece to fix a bottleneck, or all four for a complete launch. Every piece is built to connect with the others.':
      'Prenez une pièce pour débloquer un point précis, ou les quatre pour un lancement complet. Chaque pièce est conçue pour s’emboîter avec les autres.',
    'Brand Identity': 'Identité de marque',
    'Look like the brand you’re becoming.': 'Ayez l’image de la marque que vous devenez.',
    'Logo suite (primary, secondary, icon marks)': 'Déclinaisons du logo (principal, secondaire, icônes)',
    'Color palette & typography system': 'Palette de couleurs & typographie',
    'Brand guidelines': 'Charte graphique',
    'Packaging & label design': 'Packaging & étiquettes',
    'Social media starter kit & templates': 'Kit réseaux sociaux & modèles',
    'Print-ready & vector assets': 'Fichiers vectoriels & prêts à imprimer',
    'Available Standalone or in Full Launch': 'Disponible seul ou dans le lancement complet',
    '· Logistics': '· Logistique',
    '· Cosmetics': '· Cosmétiques',
    '· Fashion': '· Mode',
    'Brand identities we designed': 'Identités de marque que nous avons créées',
    'Real brand identities we designed for our clients.': 'De vraies identités de marque créées pour nos clients.',
    'Arxion Logistics logo': 'Logo Arxion Logistics',
    'Arxion branded shipping box': 'Carton d’expédition Arxion',
    'Arxion branded delivery truck': 'Camion de livraison aux couleurs d’Arxion',
    'Arxion business cards': 'Cartes de visite Arxion',
    'Arxion reception wall signage': 'Signalétique d’accueil Arxion',
    'Taakit Cosmetics logo': 'Logo Taakit Cosmetics',
    'Taakit product bottles and jar': 'Flacons et pot Taakit',
    'Taakit illuminated storefront sign': 'Enseigne lumineuse Taakit',
    'Taakit gift box packaging': 'Coffret cadeau Taakit',
    'Taakit business cards': 'Cartes de visite Taakit',
    'Etala Store logo': 'Logo Etala Store',
    'Etala shopping bag': 'Sac shopping Etala',
    'Etala branded t-shirt': 'T-shirt Etala',
    'Etala clothing hang tag': 'Étiquette de vêtement Etala',
    'Etala tote bag and t-shirt': 'Tote bag et t-shirt Etala',

    'Website & Digital Infrastructure': 'Site web & infrastructure digitale',
    'A website that works as hard as you do.': 'Un site qui travaille autant que vous.',
    'Website creation': 'Création de site web',
    'Landing pages built to convert ad traffic': 'Landing pages pensées pour convertir le trafic publicitaire',
    'E-commerce stores with Cash-on-Delivery & online payments': 'Boutiques e-commerce avec paiement à la livraison & en ligne',
    'Booking, quote & order forms': 'Formulaires de réservation, de devis & de commande',
    'Speed, SEO foundations & Google indexing': 'Vitesse, bases SEO & indexation Google',
    'Domain, hosting, SSL & professional email': 'Nom de domaine, hébergement, SSL & email professionnel',
    'Also available:': 'Aussi disponible :',
    'multilingual sites (Arabic / French / English), analytics & ad-tracking setup, Google Business Profile, legal pages.':
      'sites multilingues (arabe / français / anglais), suivi analytique & publicitaire, fiche Google Business, pages légales.',
    'Websites we built': 'Sites que nous avons créés',
    'Arxion · Company website': 'Arxion · Site d’entreprise',
    'Taakit · Online store': 'Taakit · Boutique en ligne',
    'Etala · Fashion store': 'Etala · Boutique de mode',
    'Every site is mobile-first, fast and built to sell.': 'Chaque site est pensé mobile, rapide et conçu pour vendre.',
    'Arxion Logistics company website on laptop and phone': 'Site d’Arxion Logistics sur ordinateur et mobile',
    'Taakit Cosmetics online store on laptop and phone': 'Boutique en ligne Taakit Cosmetics sur ordinateur et mobile',
    'Etala Store fashion e-commerce site on laptop and phone': 'Boutique de mode Etala Store sur ordinateur et mobile',

    'Digital Marketing': 'Marketing digital',
    'Stay visible. Keep customers coming.': 'Restez visible. Attirez des clients en continu.',
    'Marketing strategy: audience, competitors, positioning': 'Stratégie marketing : cible, concurrents, positionnement',
    'Social media management: planning, posting, community replies': 'Gestion des réseaux sociaux : planning, publications, réponses à la communauté',
    'Content production: graphics, carousels, short-form video': 'Création de contenu : visuels, carrousels, vidéos courtes',
    'Paid ads on Meta, TikTok & Google: setup, creatives, optimization': 'Publicité sur Meta, TikTok & Google : configuration, créations, optimisation',
    'Local SEO & Google Business Profile': 'SEO local & fiche Google Business',
    'Monthly performance reports (reach, leads, sales)': 'Rapports mensuels de performance (portée, prospects, ventes)',
    'product photography, UGC campaigns.': 'photographie produit, campagnes UGC.',
    'Taakit · Social media': 'Taakit · Réseaux sociaux',
    'Taakit Cosmetics Instagram profile and posts': 'Profil et publications Instagram de Taakit Cosmetics',
    'Sponsored Instagram ad for Taakit skincare': 'Publicité Instagram sponsorisée pour les soins Taakit',
    'Sponsored': 'Sponsorisé',
    'Shop now': 'Acheter',
    '2,431 likes': '2 431 J’aime',
    '· Natural care, delivered to your door.': '· Des soins naturels, livrés chez vous.',
    'Campaign results': 'Résultats de campagne',
    '· last 30 days': '· 30 derniers jours',
    'Reach': 'Portée',
    'Leads': 'Prospects',

    'Systems & AI Automation': 'Systèmes & automatisation IA',
    'Your business, on autopilot.': 'Votre entreprise en pilote automatique.',
    'Process audit: find where your time and leads leak': 'Audit des processus : repérer où vous perdez du temps et des prospects',
    'Instant order & booking confirmations, reminders and follow-ups (WhatsApp, SMS, email)':
      'Confirmations instantanées de commandes & rendez-vous, rappels et relances (WhatsApp, SMS, email)',
    'CRM setup: every lead and customer in one place': 'Mise en place d’un CRM : tous vos prospects et clients au même endroit',
    'Lead capture & instant routing to the right person': 'Captation de prospects & transmission immédiate à la bonne personne',
    'AI assistant answering customers 24/7 on WhatsApp & your website': 'Assistant IA qui répond à vos clients 24h/24 sur WhatsApp & votre site',
    'Live dashboards for sales, orders and team performance': 'Tableaux de bord en temps réel : ventes, commandes et performance de l’équipe',
    'connecting the tools you already use (payments, delivery companies, spreadsheets), AI for internal work (content drafts, documents, data entry), team training & documentation.':
      'connexion de vos outils existants (paiement, sociétés de livraison, tableurs), IA pour le travail interne (brouillons, documents, saisie), formation de l’équipe & documentation.',
    'Automations': 'Automatisations',
    '· today': '· aujourd’hui',
    'Live': 'En direct',
    'Orders confirmed': 'Commandes confirmées',
    'Reminders sent': 'Rappels envoyés',
    'Leads routed': 'Prospects transmis',
    'AI replies': 'Réponses IA',
    '· avg 3s': '· moy. 3 s',
    'New order #2087 · 349 MAD': 'Nouvelle commande #2087 · 349 MAD',
    'Owner alerted · delivery team notified · 02:15': 'Gérant alerté · équipe de livraison prévenue · 02:15',
    'CRM · synced automatically': 'CRM · synchronisé automatiquement',
    'Hind A. · Linen dress': 'Hind A. · Robe en lin',
    'Shipped': 'Expédiée',
    'Nadia R. · Pink blazer M': 'Nadia R. · Blazer rose M',
    'Confirmed': 'Confirmée',
    'AI assistant · online': 'Assistant IA · en ligne',
    'Today': 'Aujourd’hui',
    'Salam! Is the pink blazer available in size M?': 'Salam ! Le blazer rose est dispo en taille M ?',
    'AI assistant': 'Assistant IA',
    'Salam 👋 Yes, the Classic Pink Blazer in M is in stock: 349 MAD, delivered in 24–48h, cash on delivery. Shall I reserve it for you?':
      'Salam 👋 Oui, le Blazer Rose Classique en M est en stock : 349 MAD, livré en 24–48 h, paiement à la livraison. Je vous le réserve ?',
    'Yes please 🙏': 'Oui, merci 🙏',
    'Done ✅ Order': 'C’est fait ✅ Commande',
    'confirmed. We\'ll message you when it ships.': 'confirmée. On vous écrit dès l’expédition.',
    'Message': 'Message',

    'Full Launchpad': 'Lancement complet',
    'Want every piece?': 'Vous voulez toutes les pièces ?',
    'Get all four built together by one team, connected from day one, so you launch as a finished business.':
      'Les quatre, construites ensemble par une seule équipe et connectées dès le premier jour, pour lancer une entreprise prête à tourner.',
    'Start the Full Launchpad': 'Démarrer le lancement complet',
    'Compare ways to work': 'Comparer les formules',

    'For existing clients': 'Pour nos clients',
    'Care & Growth': 'Suivi & croissance',
    'We keep it all running, and improving.': 'On fait tout tourner, et on l’améliore en continu.',
    'Hosting, security & daily backups': 'Hébergement, sécurité & sauvegardes quotidiennes',
    '24/7 monitoring of your website & automations': 'Surveillance 24h/24 de votre site & de vos automatisations',
    'Updates, fixes and content changes (banners, products, promos)': 'Mises à jour, corrections et modifications de contenu (bannières, produits, promos)',
    'Priority support channel': 'Support prioritaire',
    'Monthly report & growth recommendations': 'Rapport mensuel & recommandations de croissance',
    'Ongoing conversion improvements': 'Optimisation continue des conversions',
    'Example care dashboard for Taakit Cosmetics': 'Exemple de tableau de suivi pour Taakit Cosmetics',
    'Care & Growth plan': 'Formule Suivi & croissance',
    'All systems operational': 'Tous les systèmes sont opérationnels',
    'Uptime · 30 days': 'Disponibilité · 30 jours',
    'Page speed': 'Vitesse du site',
    'Backup · daily 03:00': 'Sauvegarde · chaque jour à 03:00',
    'SSL & security scan': 'SSL & contrôle de sécurité',
    'Order automations': 'Automatisations des commandes',
    'Monthly report · conversion': 'Rapport mensuel · conversion',
    '▲ 0.6 pts': '▲ 0,6 pt',
    '“Update the homepage banner for the summer sale”': '« Mettre à jour la bannière d’accueil pour les soldes d’été »',
    'Priority request · done in 2 h': 'Demande prioritaire · traitée en 2 h',
    'Done': 'Terminé',

    'Great products fail': 'De bons produits échouent',
    'for the wrong reasons.': 'pour de mauvaises raisons.',
    'You’re great at what you make. But to sell it, you end up learning branding, websites, ads, customer support and a dozen tools. Your product gets less of you, and the business stalls.': 'Vous excellez dans ce que vous faites. Mais pour le vendre, il faut gérer l’image de marque, le site, la publicité, le service client et une dizaine d’outils. Votre produit passe au second plan, et l’entreprise stagne.',
    'Ads': 'Publicité',
    'Instagram posts': 'Posts Instagram',
    'Replying to DMs': 'Réponses aux messages',
    'Order tracking': 'Suivi des commandes',
    'Customer list': 'Fichier clients',
    'Follow-ups': 'Relances clients',
    'Time left for your product:': 'Temps restant pour votre produit :',
    'not much.': 'presque rien.',
    'One team, one plan, everything connected.': 'Une équipe, un plan, tout est connecté.',
    'You stay on your craft.': 'Vous restez sur votre métier.',
    'Your brand, your website, the systems that run it and the marketing that grows it, built and managed by one team. You stay focused on what you make.': 'Votre marque, votre site, les systèmes qui les font tourner et le marketing qui les développe, créés et gérés par une seule équipe. Vous restez concentré sur votre produit.',
    'Most agencies stop at a nice website. We also build the systems behind it, so orders, replies and follow-ups happen on their own.': 'La plupart des agences s’arrêtent à un beau site. Nous construisons aussi les systèmes derrière, pour que commandes, réponses et relances se fassent toutes seules.',
    'Food & artisan products': 'Alimentation & artisanat',
    'Online stores': 'Boutiques en ligne',
    'Electronics & tech retail': 'Électronique & high-tech',
    'Clinics': 'Cliniques',
    'Fashion': 'Mode',
    'Typeface · Amoria': 'Typographie · Amoria',
    'Typeface · Avenir Next': 'Typographie · Avenir Next',
    'Typeface · Great Vibes': 'Typographie · Great Vibes',
    'Typeface · Rajdhani': 'Typographie · Rajdhani',
    'Previous slide': 'Page précédente',
    'Next slide': 'Page suivante',
    'Close': 'Fermer',
    '“I want a fresh start.”': '« Je veux un nouveau départ. »',
    'A new business, or a full rebrand of the one you have. All built together.': 'Une nouvelle entreprise, ou une refonte complète de la vôtre. Tout est construit ensemble.',
    'Brand identity or rebrand': 'Identité de marque ou refonte',
    'New website or online store': 'Nouveau site ou boutique en ligne',
    'Launch or relaunch marketing': 'Marketing de lancement ou de relance',

    'Pick any piece to see what it does': 'Choisissez une pièce pour découvrir son rôle',
    'Without it': 'Sans elle',
    'The piece that connects all the others. One team, one plan, everything working together.': 'La pièce qui relie toutes les autres. Une équipe, un plan, tout fonctionne ensemble.',
    'Five good pieces that never talk to each other.': 'Cinq bonnes pièces qui ne communiquent jamais entre elles.',
    'What you make, and what you’re best at. This piece is yours. We build everything around it.': 'Ce que vous créez, et ce que vous faites de mieux. Cette pièce est la vôtre. On construit tout autour.',
    'There’s nothing to sell. Luckily, you have this one.': 'Il n’y a rien à vendre. Heureusement, vous l’avez déjà.',
    'How people recognise and remember you: your name, logo, colours and packaging.': 'Ce qui permet de vous reconnaître et de se souvenir de vous : nom, logo, couleurs et packaging.',
    'You look like everyone else, so people compare prices.': 'Vous ressemblez à tout le monde, alors on compare les prix.',
    'How new customers hear about you: social media, ads and Google.': 'Comment de nouveaux clients vous découvrent : réseaux sociaux, publicité et Google.',
    'You have a great business that nobody knows about.': 'Vous avez une belle entreprise que personne ne connaît.',
    'Your shop window, open day and night. People find you, trust you and buy.': 'Votre vitrine, ouverte jour et nuit. On vous trouve, on vous fait confiance, on achète.',
    'People look you up, find nothing, and buy elsewhere.': 'On vous cherche, on ne trouve rien, et on achète ailleurs.',
    'The help that never sleeps. It answers calls, takes orders and follows up for you.': 'L’aide qui ne dort jamais. Elle répond aux appels, prend les commandes et relance pour vous.',
    'You do it all by hand, and customers slip away.': 'Vous faites tout à la main, et des clients vous échappent.',

    // ways to work
    'From a free call': 'Du premier appel',
    'to open for business.': 'au lancement.',
    'Free call': 'Appel gratuit',
    'Tell us about your business and what’s holding it back.': 'Parlez-nous de votre entreprise et de ce qui la freine.',
    'Honest advice, no obligation': 'Des conseils honnêtes, sans engagement',
    'We write down what we’ll build, and when you’ll have it.': 'On écrit ce qu’on va construire, et pour quand.',
    'One fixed price, before we start': 'Un prix fixe, avant de commencer',
    'One team builds it all. Nothing for you to coordinate.': 'Une seule équipe s’occupe de tout. Rien à coordonner.',
    'A private link to follow the work': 'Un lien privé pour suivre l’avancement',
    'Launch': 'Lancement',
    'You go live. We show you how to run everything.': 'Vous êtes en ligne. On vous montre comment tout gérer.',
    'Training and support included': 'Formation et accompagnement inclus',
    'Calling you…': 'On vous appelle…',
    'Connected': 'En ligne',
    'Your plan': 'Votre plan',
    'What we’ll build': 'Ce qu’on construit',
    'Delivery date': 'Date de livraison',
    'Fixed price': 'Prix fixe',
    'Your private link': 'Votre lien privé',
    'yourbrand.com': 'votremarque.com',
    'New order': 'Nouvelle commande',
    'Pick where': 'Choisissez votre',
    'you start.': 'point de départ.',
    '“I’m starting from zero.”': '« Je pars de zéro. »',
    'Everything you need to open for business, built together.': 'Tout ce qu’il faut pour vous lancer, construit ensemble.',
    'One service': 'Un seul service',
    '“I need to fix one thing.”': '« J’ai une chose à régler. »',
    'Add the missing piece. It connects to what you already have.': 'Ajoutez la pièce manquante. Elle se connecte à l’existant.',
    'Which one?': 'Laquelle ?',
    'Website': 'Site web',
    'Automation': 'Automatisation',
    'Care & Growth · monthly': 'Suivi & croissance · mensuel',
    '“Keep it running for me.”': '« Gérez tout pour moi. »',
    'We look after everything, so you can look after customers.': 'On veille sur tout, vous veillez sur vos clients.',
    'Site & automations watched daily': 'Site & automatisations suivis chaque jour',
    'Running smoothly': 'Tout fonctionne',
    'Not sure?': 'Vous hésitez ?',
    'The call is free, and you’ll know the price before we start.': 'L’appel est gratuit, et vous connaîtrez le prix avant de commencer.',
    'Automation setup': 'Mise en place des automatisations',
    'Launch marketing': 'Marketing de lancement',
    'Hosting, security & backups': 'Hébergement, sécurité & sauvegardes',
    'Updates & content changes': 'Mises à jour & contenus',
    'Monthly report': 'Rapport mensuel',
    'Two ways to work with us': 'Deux façons de travailler avec nous',
    'Start from zero,': 'Partir de zéro,',
    'or fix one bottleneck.': 'ou débloquer un seul point.',
    'Launching something new or growing something that already sells, you get the same team and the same standard. Only the scope changes.':
      'Que vous lanciez un nouveau projet ou développiez une activité qui vend déjà, vous avez la même équipe et la même exigence. Seul le périmètre change.',
    'Path A · Full Launchpad': 'Option A · Lancement complet',
    'Best for new brands & product launches': 'Idéal pour les nouvelles marques & lancements de produit',
    'The Full Launchpad': 'Le lancement complet',
    'All four pieces built together by one team, connected from day one, so you launch as a finished business.':
      'Les quatre pièces construites ensemble par une seule équipe et connectées dès le premier jour, pour lancer une entreprise prête à tourner.',
    'What gets built': 'Ce que nous construisons',
    'How it works': 'Comment ça se passe',
    'Discovery call': 'Appel découverte',
    'We learn your product, market and goals.': 'On découvre votre produit, votre marché et vos objectifs.',
    'Plan & quote': 'Plan & devis',
    'A clear scope, timeline and price.': 'Un périmètre, un planning et un prix clairs.',
    'Build': 'Réalisation',
    'Brand, website, marketing and systems, built together.': 'Marque, site, marketing et systèmes, construits ensemble.',
    'Launch & handover': 'Lancement & passation',
    'Go live, with training and support.': 'Mise en ligne, avec formation et accompagnement.',
    'Path B · Modular': 'Option B · À la carte',
    'Best for businesses already selling': 'Idéal pour les entreprises qui vendent déjà',
    'Plug in one piece': 'Ajoutez une seule pièce',
    'Add the piece you’re missing today. Add more whenever you’re ready. Every piece connects to the rest.':
      'Ajoutez la pièce qui vous manque aujourd’hui, et les autres quand vous serez prêt. Chaque pièce se connecte au reste.',
    'What’s slowing you down?': 'Qu’est-ce qui vous freine ?',
    'Pick your bottleneck': 'Choisissez votre blocage',
    'Our brand looks inconsistent or improvised': 'Notre image de marque manque de cohérence',
    'Our website doesn’t bring in orders': 'Notre site ne génère pas de commandes',
    'Not enough people find us online': 'Trop peu de gens nous trouvent en ligne',
    'We miss leads and reply to orders by hand': 'On perd des prospects et on traite les commandes à la main',
    'Pick one to see which piece plugs in.': 'Choisissez-en un pour voir quelle pièce s’ajoute.',
    'Tell us your bottleneck': 'Parlez-nous de votre blocage',
    'Not sure which path fits?': 'Vous hésitez entre les deux ?',
    'Tell us where you are on WhatsApp and we’ll recommend one.': 'Expliquez-nous votre situation sur WhatsApp, on vous conseillera.',
    'Ask on WhatsApp': 'Demander sur WhatsApp',
    'Logo suite & visual system': 'Logo & identité visuelle',
    'Social media starter kit': 'Kit réseaux sociaux',
    'Website or online store': 'Site web ou boutique en ligne',
    'Cash-on-Delivery & online payments': 'Paiement à la livraison & en ligne',
    'Speed, SEO & Google indexing': 'Vitesse, SEO & indexation Google',
    'Strategy & social media management': 'Stratégie & gestion des réseaux sociaux',
    'Content: graphics, carousels, video': 'Contenu : visuels, carrousels, vidéo',
    'Paid ads on Meta, TikTok & Google': 'Publicité sur Meta, TikTok & Google',
    'Instant WhatsApp confirmations & reminders': 'Confirmations & rappels WhatsApp instantanés',
    'CRM setup & instant lead routing': 'Mise en place d’un CRM & transmission immédiate des prospects',
    'AI assistant answering customers 24/7': 'Assistant IA qui répond à vos clients 24h/24',

    // contact
    'Let’s put': 'Assemblons',
    'the pieces together.': 'les pièces ensemble.',
    'What happens next': 'La suite',
    'Send the form': 'Envoyez le formulaire',
    'It takes one minute.': 'Une minute suffit.',
    'We call you': 'On vous appelle',
    'At the time that suits you.': 'Au moment qui vous convient.',
    'You get a clear plan': 'Vous recevez un plan clair',
    'With a fixed price. No obligation.': 'Avec un prix fixe. Sans engagement.',
    'Prefer to talk now?': 'Envie d’en parler tout de suite ?',
    'Chat on WhatsApp': 'Écrire sur WhatsApp',
    'Fastest reply': 'Réponse la plus rapide',
    'Call us': 'Appelez-nous',
    'Business name': 'Nom de l’entreprise',
    'WhatsApp or phone': 'WhatsApp ou téléphone',
    'First and last name': 'Prénom et nom',
    'Best time to call you': 'Le meilleur moment pour vous appeler',
    '(optional)': '(facultatif)',
    'Morning': 'Matin',
    'Afternoon': 'Après-midi',
    'Evening': 'Soir',
    'Anything else?': 'Autre chose à préciser ?',
    'Free, no obligation. We only use your details to reply to you.': 'Gratuit, sans engagement. Vos informations servent uniquement à vous répondre.',
    'Thank you. Talk soon!': 'Merci. À très vite !',
    'We\'ll contact you shortly to set up your call.': 'On vous contacte très vite pour fixer l’appel.',
    'Send another request': 'Envoyer une autre demande',
    'The Full Launchpad includes all four services.': 'Le lancement complet inclut les quatre services.',
    'Tell us your business name or idea.': 'Indiquez le nom de votre entreprise ou de votre idée.',
    'Websites & online stores': 'Sites web & boutiques en ligne',
    'Workflow automation': 'Automatisation des tâches',
    'Let’s Put the Pieces Together.': 'Assemblons les pièces ensemble.',
    'Tell us what you\'re building and where you\'re stuck. We\'ll come back with a clear plan, whether that\'s a full launch or a single module.':
      'Dites-nous ce que vous construisez et ce qui vous bloque. Nous revenons vers vous avec un plan clair, qu’il s’agisse d’un lancement complet ou d’un seul module.',
    'Fastest reply · WhatsApp Quick Chat': 'Réponse la plus rapide · WhatsApp',
    'Based in Morocco · Working Worldwide': 'Basés au Maroc · Clients dans le monde entier',
    'Full Name': 'Nom complet',
    'Business Name / Concept': 'Nom de l’entreprise / projet',
    'WhatsApp / Phone Number': 'WhatsApp / Téléphone',
    'Email': 'Email',
    'What does your business need?': 'De quoi votre entreprise a-t-elle besoin ?',
    'Website & Infrastructure': 'Site web & infrastructure',
    'Select all that apply.': 'Plusieurs choix possibles.',
    'The Full Launchpad includes all four modules.': 'Le lancement complet inclut les quatre modules.',
    'Project details': 'Détails du projet',
    'We only use your details to reply to you.': 'Vos informations servent uniquement à vous répondre.',
    'Book My Free Call': 'Réserver mon appel gratuit',
    'Sending…': 'Envoi…',
    'Your name': 'Votre nom',
    'Brand or idea': 'Marque ou idée',
    'you@brand.com': 'vous@marque.com',
    'What are you building, and where are you stuck?': 'Que construisez-vous, et qu’est-ce qui vous bloque ?',
    'Please enter your name.': 'Merci d’indiquer votre nom.',
    'Tell us your business name or concept.': 'Indiquez le nom de votre entreprise ou de votre projet.',
    'That number doesn\'t look right.': 'Ce numéro ne semble pas valide.',
    'Add a WhatsApp number or an email so we can reply.': 'Ajoutez un numéro WhatsApp ou un email pour que l’on puisse vous répondre.',
    'That email doesn\'t look right.': 'Cet email ne semble pas valide.',
    'Pick at least one option.': 'Choisissez au moins une option.',
    'Please confirm you’re not a robot.': 'Merci de confirmer que vous n’êtes pas un robot.',
    'We couldn’t verify the robot check. Please tick the box again and resend.': 'La vérification anti-robot a échoué. Cochez à nouveau la case et renvoyez le formulaire.',
    'Something went wrong sending your details. Please try again, or message us on WhatsApp.':
      'Un problème est survenu lors de l’envoi. Réessayez ou écrivez-nous sur WhatsApp.',
    'Your project details are in.': 'Votre projet est bien reçu.',
    'We\'ll review them and get back to you shortly.': 'Nous l’étudions et revenons vers vous rapidement.',
    'Also send on WhatsApp': 'Envoyer aussi sur WhatsApp',
    'Send another': 'Envoyer un autre projet',

    // footer
    'Footer': 'Pied de page',
    'You build the product. We handle everything else.': 'Vous créez le produit. On s’occupe du reste.',
    'Explore': 'Explorer',
    'Get in touch': 'Nous contacter',
    'ONERA. All rights reserved.': 'ONERA. Tous droits réservés.',
    'Back to top': 'Retour en haut',
    'ONERA on Instagram': 'ONERA sur Instagram',
    'Chat with ONERA on WhatsApp': 'Discuter avec ONERA sur WhatsApp',
    'Email ONERA': 'Écrire à ONERA',
  };

  // Text that JavaScript builds with numbers or names in it
  const PATTERNS = [
    [/^Open (.+) brand guidelines$/, 'Ouvrir la charte graphique de $1'],
    [/^Copy primary colour (.+)$/, 'Copier la couleur principale $1'],
    [/^Copy secondary colour (.+)$/, 'Copier la couleur secondaire $1'],
    [/^Copy tertiary colour (.+)$/, 'Copier la troisième couleur $1'],
    [/^(.+) website preview, focus to scroll$/, 'Aperçu du site $1, à faire défiler'],
    [/^(.+) website, full page$/, 'Site $1, page complète'],
    [/^(\d+) pieces · 0 connected$/, '$1 pièces · aucune connectée'],
    [/^Connecting… (\d+) of (\d+)$/, 'Connexion… $1 sur $2'],
    [/^(\d+) of (\d+) connected · business running$/, '$1 sur $2 connectées · entreprise en marche'],
    [/^Plug in · (\d+)$/, 'Pièce à ajouter · $1'],
    [/^Plug in piece (\d+)$/, 'Ajouter la pièce $1'],
    [/^Thanks, (.+)\. Talk soon!$/, 'Merci, $1. À très vite !'],
    [/^We'll contact you on (.+) to set up your call\.$/, 'On vous contacte via $1 pour fixer l’appel.'],
  ];

  const WA_TEXT = {
    'Hi%20ONERA%2C%20I%27d%20like%20to%20talk%20about%20a%20project.': 'Bonjour%20ONERA%2C%20j%E2%80%99aimerais%20parler%20d%E2%80%99un%20projet.',
    'Hi%20ONERA%2C%20which%20path%20fits%20my%20business%3F': 'Bonjour%20ONERA%2C%20quelle%20formule%20convient%20%C3%A0%20mon%20entreprise%20%3F',
  };

  const META = {
    en: {
      title: 'ONERA — You Build the Product. We Handle Everything Else.',
      description: 'ONERA is the business execution partner for founders: brand identity, high-converting storefronts, smart WhatsApp automations and content — the missing pieces that make your business run. Based in Morocco, working worldwide.',
    },
    fr: {
      title: 'ONERA — Vous créez le produit. On s’occupe du reste.',
      description: 'ONERA accompagne les fondateurs de A à Z : identité de marque, sites e-commerce qui convertissent, automatisations WhatsApp et contenu. Les pièces qui font tourner votre entreprise. Basés au Maroc, clients dans le monde entier.',
    },
  };

  const ATTRS = ['placeholder', 'aria-label', 'alt', 'title'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'svg', 'SVG']);
  const originals = new WeakMap();       // text node -> English text
  const attrOriginals = new WeakMap();   // element -> { attr: English value }
  let lang = 'en';
  let observer = null;

  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  function toFr(en) {
    const key = norm(en);
    if (!key) return null;
    if (FR[key] !== undefined) return FR[key];
    for (const [re, out] of PATTERNS) if (re.test(key)) return key.replace(re, out);
    return null;
  }
  const keepSpacing = (orig, text) => orig.match(/^\s*/)[0] + text + orig.match(/\s*$/)[0];

  function translateText(node) {
    const current = node.nodeValue;
    const stored = originals.get(node);
    // text replaced by the page since we last saw it: that is the new English source
    const en = stored !== undefined && (current === stored.fr || current === stored.en) ? stored.en : current;
    const fr = toFr(en);
    if (fr === null) { originals.delete(node); return; }
    const out = keepSpacing(en, fr);
    originals.set(node, { en, fr: out });
    if (node.nodeValue !== out) node.nodeValue = out;
  }
  function restoreText(node) {
    const stored = originals.get(node);
    if (stored && node.nodeValue === stored.fr) node.nodeValue = stored.en;
  }

  function translateAttrs(el) {
    let store = attrOriginals.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const v = el.getAttribute(a);
      if (store && store[a] && v === store[a].fr) continue;
      const fr = toFr(v);
      if (fr === null) continue;
      store = store || {};
      store[a] = { en: v, fr };
      el.setAttribute(a, fr);
    }
    if (el.tagName === 'A' && el.href.includes('wa.me/')) {
      const href = el.getAttribute('href');
      for (const [en, fr] of Object.entries(WA_TEXT)) {
        if (href.includes(en)) {
          store = store || {};
          store.href = { en: href, fr: href.replace(en, fr) };
          el.setAttribute('href', store.href.fr);
        }
      }
    }
    if (store) attrOriginals.set(el, store);
  }
  function restoreAttrs(el) {
    const store = attrOriginals.get(el);
    if (!store) return;
    for (const [a, { en, fr }] of Object.entries(store)) if (el.getAttribute(a) === fr) el.setAttribute(a, en);
  }

  function walk(root, onText, onEl) {
    if (root.nodeType === Node.TEXT_NODE) { onText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE || SKIP.has(root.nodeName)) return;
    onEl(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeType === Node.ELEMENT_NODE && SKIP.has(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    let n = tw.nextNode();
    while (n) { n.nodeType === Node.TEXT_NODE ? onText(n) : onEl(n); n = tw.nextNode(); }
  }

  function setMeta(l) {
    document.title = META[l].title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', META[l].description);
  }

  function apply(l) {
    lang = l;
    document.documentElement.lang = l;
    setMeta(l);
    if (l === 'fr') {
      walk(document.body, translateText, translateAttrs);
      if (!observer) {
        observer = new MutationObserver((muts) => {
          if (lang !== 'fr') return;
          for (const m of muts) {
            if (m.type === 'characterData') translateText(m.target);
            else m.addedNodes.forEach((n) => walk(n, translateText, translateAttrs));
          }
        });
      }
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    } else {
      observer?.disconnect();
      walk(document.body, restoreText, restoreAttrs);
    }
    document.querySelectorAll('[data-lang-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.langBtn === l)));
    window.dispatchEvent(new CustomEvent('onera:lang', { detail: l }));
  }

  function saved() {
    try { return localStorage.getItem('onera:lang'); } catch (e) { return null; }
  }
  function remember(l) {
    try { localStorage.setItem('onera:lang', l); } catch (e) { /* storage unavailable */ }
  }

  window.ONERA_I18N = { get lang() { return lang; }, t: (en) => (lang === 'fr' ? toFr(en) ?? en : en) };

  function init() {
    document.querySelectorAll('[data-lang-btn]').forEach((b) => b.addEventListener('click', () => {
      const l = b.dataset.langBtn;
      remember(l);
      if (l !== lang) apply(l);
    }));
    // first visit: follow the browser language (French for most Moroccan visitors)
    const start = saved() || ((navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en');
    if (start === 'fr') apply('fr');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
