# Design

## Context

Voir `proposal.md` - Why pour la motivation. Les contraintes techniques qui façonnent l'approche sont les suivantes.

L'intégration existante ne crée aujourd'hui qu'une plateforme `switch` et ne rattache son entité à aucun appareil. Le panneau de bord ne peut donc pas la découvrir : sa seule voie de découverte sanctionnée est une correspondance entre un thermostat Versatile Thermostat et des entités regroupées sous un appareil du registre.

Le panneau de bord expose trois familles de contributions utiles ici, avec des propriétés d'accueil très différentes :

- `thermostat_widget` et `global_widget` reçoivent `hass` et un contexte de placement, sans aucune propriété de configuration : une contribution sur ces accueils ne peut pas demander au dashboard d'enregistrer quoi que ce soit.
- `thermostat_config` reçoit en plus les propriétés de configuration (valeurs, erreurs, proposition de changements, brouillon) mais ces propriétés ne concernent que les réglages possédés par le dashboard. Le dashboard n'enregistre jamais les options d'un plugin tiers.

Autrement dit : le dashboard fournit le cadre et les emplacements, jamais la persistance des réglages d'un plugin. Toute écriture doit donc être portée par l'intégration elle-même.

Trois contraintes de compatibilité encadrent le travail : la version de `vtherm_api` actuellement déclarée (`>=0.2.0`) n'offre pas l'enregistrement de plugin d'interface, disponible seulement depuis `0.11.0` ; le plancher de Home Assistant doit passer à `2026.12.0` (D11), au-dessus du cœur de l'environnement de développement actuel ; et aucun workflow d'intégration continue n'installe Node ni ne recompile le JavaScript. Le bundle livré est donc la seule source de vérité distribuée.

L'outillage de développement ne tient pas non plus le plancher visé : l'environnement de test est défini par un conteneur dont aucun contrôle du dépôt ne dépend, et par des dépendances qui ne se résolvent pas contre un cœur `2026.12`. Il est donc repris dans ce changement (D12, D13) avant toute vérification du code ajouté.

Aucune instance Home Assistant n'est démarrée par le dépôt : ni par l'espace de travail, ni par l'intégration continue. Toute vérification passe par la suite de tests automatisés, qui simule Home Assistant avec le harnais publié par le cœur.

## Goals / Non-Goals

**Goals:**

- Rendre chaque réplication découvrable depuis le panneau sans qu'aucun thermostat ne soit connu à l'avance.
- Rendre le panneau facultatif à tous les niveaux : installé, absent, chargé après l'intégration, retiré après chargement.
- Ramener le nombre d'écritures exposées au strict nécessaire : une bascule d'activation, déjà portée par l'interrupteur existant, et le changement du climat cible.
- Garantir qu'une mise à jour du module d'interface atteigne le navigateur sans manœuvre manuelle.
- Déclarer une compatibilité de cœur homogène entre les métadonnées HACS et les métadonnées de développement.

**Non-Goals:**

- Aucune configuration centrale : aucune contribution `general_config`, aucun réglage partagé entre entrées.
- Aucun recalcul en JavaScript de la régulation, des modes ou des préréglages : le panneau ne fait que présenter ce que les climates publient.
- Aucune modification du dashboard, de son SDK ni du moteur de régulation.
- Aucune migration de données : les couples existants restent valides et leurs entrées conservent leur identité.
- Pas d'ajout d'étape Node en intégration continue dans ce changement.

## Decisions

### D1 - Appareil propre par entrée, plutôt qu'un rattachement à l'appareil du thermostat cible

Chaque entrée crée son propre appareil dans le registre Home Assistant, identifié par le couple (domaine de l'intégration, `entry_id`). L'interrupteur et la nouvelle entité d'état y sont rattachés.

**Pourquoi :** le widget global dans `Dashboard > Overview` doit énumérer toutes les réplications sans connaître aucun thermostat. Une énumération ne peut partir que d'un ensemble d'appareils portant la marque de l'intégration. Si les entités étaient rattachées à l'appareil du thermostat cible, il n'existerait aucun ensemble propre : il faudrait partir de tous les appareils Versatile Thermostat, puis deviner lesquels portent une réplication, ce qui n'est ni exhaustif ni robuste.

**Alternatives écartées :**

- *Rattacher au thermostat cible* : aucun appareil propre, donc aucune énumération possible ; rend le widget global infaisable. Écartée.
- *Énumérer depuis les entités plutôt que les appareils* : les entités ne portent pas de marque de domaine exploitable de façon fiable et la correspondance vers le thermostat resterait indirecte. Écartée.
- *Interroger le serveur* : introduirait un appel asynchrone dans un prédicat de visibilité, qui doit rester pur et synchrone. Écartée.

**Conséquence :** l'appareil de la réplication est distinct de celui du thermostat cible. C'est un choix assumé, pas un effet de bord : il rend la réplication visible comme une entité de premier ordre dans Home Assistant, au prix d'un appareil supplémentaire par entrée.

### D2 - Entité d'état portant la paire de climates

Une entité de la plateforme `sensor` est ajoutée par entrée. Elle publie le climat physique, le climat cible et l'état d'activation.

**Pourquoi :** c'est la surface de rapprochement. Le panneau reçoit un identifiant de thermostat, le résout en entité climate, puis cherche l'appareil de réplication dont le climat cible est cette entité. Sans une entité publiant cette valeur, ce rapprochement n'existe pas et le widget ne peut pas être restreint au bon thermostat.

L'état de l'entité elle-même reste secondaire : ce sont les valeurs exposées qui portent le contrat. Le nom technique de l'entité doit donc être stable, puisque c'est la clé de lecture côté interface.

**Alternatives écartées :**

- *Réutiliser l'interrupteur* : un interrupteur peut porter des attributs, mais il est déjà chargé d'une sémantique d'activation ; y greffer l'identité mélange deux responsabilités et complique la lecture du registre. Écartée.
- *Publier la paire dans le titre de l'entrée seulement* : un titre est modifiable par l'utilisateur et n'est pas une donnée interrogeable. Écartée.

### D3 - Découverte pure et synchrone, avec repli explicite

Le rapprochement thermostat vers réplications et l'énumération complète lisent les registres d'appareils et d'entités déjà présents dans le contexte du panneau, sans appel serveur.

**Pourquoi :** un prédicat de visibilité est évalué à chaque changement de contexte ; il doit être pur, synchrone et bon marché. Un appel réseau y serait à la fois coûteux et non déterministe.

**Contrainte réelle :** le contexte du panneau peut ne pas contenir les registres. Ce cas est déjà pris en compte ailleurs dans le dashboard, où l'absence des deux registres est explicitement traitée. La conséquence est assumée et rendue visible : quand les registres manquent, le widget global affiche un état vide explicite plutôt qu'un tableau partiel ou faux, et le widget de thermostat ne s'affiche pas.

**Alternatives écartées :**

- *Deviner par nom affiché ou par suffixe d'`entity_id`* : fragile, et faux dès qu'un utilisateur renomme. Écartée.
- *Tableau partiel complété plus tard* : un demi-tableau se lit comme une donnée exacte. Écartée.

### D4 - Écritures immédiates, sans brouillon

Les deux surfaces d'action écrivent directement : la carte de l'onglet et la bascule du widget global.

**Pourquoi :** sur `global_widget`, le dashboard ne fournit aucune propriété de configuration, donc aucun brouillon et aucune action de sauvegarde ne peuvent être dessinés. Un formulaire avec Enregistrer/Annuler y serait une illusion. Sur `thermostat_config`, un brouillon partagé appartiendrait au dashboard et ne sauvegarderait pas les options du plugin.

La cohérence impose donc le même modèle sur les deux surfaces : le geste est l'écriture. Cela implique que l'annulation n'existe pas et que le refus doit être explicite et laisser la valeur précédente en place.

**Conséquence :** le changement de climat cible n'est pas réversible par un bouton Annuler. Il reste réversible en reconfigurant l'ancienne valeur, ce qui suffit pour une action non destructive et de fréquence faible.

**Alternatives écartées :**

- *Brouillon local dans la carte + action Enregistrer dessinée par le composant* : possible techniquement, mais crée deux modèles mentaux différents entre la carte et le widget global, et le brouillon ne survivrait pas à un changement d'onglet. Écartée faute de bénéfice.
- *Passer par les propriétés de configuration du dashboard* : le dashboard n'enregistre pas les options d'un plugin tiers. Inapplicable.

### D5 - Canal d'écriture : services Home Assistant pour l'activation, commandes WebSocket dédiées pour la configuration

L'activation et la suspension passent par les services d'interruption de l'interrupteur, déjà exposés par Home Assistant. Le changement de climat cible passe par une commande WebSocket propre à l'intégration, réservée aux administrateurs.

**Pourquoi :** l'activation est déjà un service Home Assistant ; la réutiliser garantit un comportement identique quel que soit le déclencheur (interface, automatisation, dashboard) et évite un second chemin d'écriture à maintenir. Le changement de cible, lui, doit valider la paire, refuser les doublons et régénérer le titre : cette logique appartient à l'intégration et ne doit pas être dupliquée. Une commande dédiée la porte une seule fois, avec une réponse structurée par champ.

La restriction aux administrateurs est cohérente avec la modification d'une entrée de configuration, et le dashboard expose déjà l'indicateur correspondant.

**Alternatives écartées :**

- *Deux chemins d'écriture pour l'activation* : divergence garantie à terme. Écartée.
- *Écrire directement les options par un service générique* : contournerait la validation et la régénération du titre. Écartée.

### D6 - Régénération du titre lors du changement de cible

Le titre de l'entrée est reconstruit à partir du couple courant, et le nom de l'interrupteur suit.

**Pourquoi :** le titre actuel encode déjà la paire. Après un changement de cible, un titre inchangé désigne une cible qui n'existe plus, et le nom de l'interrupteur - dérivé du titre - devient faux. Laisser un nom faux est pire qu'un renommage automatique, parce que rien ne le signale.

**Conséquence assumée :** un titre personnalisé par l'utilisateur serait écrasé. Aucun champ de titre libre n'existe aujourd'hui, donc aucun titre personnalisé ne peut exister au moment du changement ; le cas ne se pose que si un tel champ était ajouté plus tard, et devra alors être rouvert.

**Contrainte :** l'identifiant unique de l'interrupteur reste `entry_id` et ne change pas. Seul l'affichage évolue, donc l'historique et les automatisations existantes ne sont pas affectés.

### D7 - Enregistrement du plugin compté par entrée, désenregistrement à la dernière

L'enregistrement a lieu au chargement de la première entrée et le désenregistrement au déchargement de la dernière.

**Pourquoi :** une entrée peut être rechargée seule. Enregistrer à chaque chargement produirait un doublon refusé ; désenregistrer à chaque déchargement ferait disparaître les surfaces alors qu'une autre entrée est encore active.

**Alternatives écartées :**

- *Enregistrer au démarrage de Home Assistant* : ferait dépendre l'enregistrement d'un ordre de démarrage entre intégrations, alors que le dashboard est facultatif. Écartée.
- *Enregistrer sans jamais désenregistrer* : laisserait un plugin orphelin après suppression de toutes les entrées. Écartée.

### D8 - Service des ressources statiques et invalidation du cache

Le module est servi depuis le composant sous une URL propre au domaine, avec la version de l'intégration en paramètre d'URL, et les en-têtes de cache désactivés.

**Pourquoi :** sans version dans l'URL, un navigateur peut conserver indéfiniment l'ancien module après une mise à jour, et l'utilisateur voit une interface obsolète sans moyen simple de s'en apercevoir. La version dans l'URL transforme une mise à jour en nouvelle ressource.

**Contrainte :** le module doit embarquer ses dépendances, faute de carte d'importation pour les imports nus dans le contexte du dashboard.

### D9 - Bundle versionné avec ses sources

Le JavaScript compilé est livré dans le dépôt à côté de son projet source, dans le même changement.

**Pourquoi :** aucun workflow n'installe Node ni ne recompile. Un bundle absent du dépôt serait donc absent du paquet distribué, et les surfaces ne se chargeraient jamais chez l'utilisateur. À l'inverse, un bundle livré sans ses sources rendrait toute correction impossible sans reconstituer le projet.

**Vérification requise :** compiler, inspecter le diff attendu du bundle, recompiler et vérifier la stabilité, puis contrôler que l'archive de distribution contient bien le module.

### D10 - Aucune nouvelle dépendance obligatoire

`http` et le panneau de bord sont déclarés en dépendances de démarrage facultatives, et le plancher de `vtherm_api` est relevé à la version qui fournit l'enregistrement d'interface.

**Pourquoi :** une dépendance obligatoire au dashboard contredirait l'exigence d'indépendance et empêcherait l'intégration de démarrer chez qui n'utilise pas le panneau. Le plancher actuel, lui, est mensonger : il autorise des versions qui ne peuvent pas exécuter le code.

**Effet de bord accepté :** une installation dont `vtherm_api` est plus ancien devra mettre à jour cette dépendance. C'est le prix d'un plancher honnête, et c'est signalé comme rupture dans la proposition.

### D11 - Plancher Home Assistant à `2026.12.0`

La version minimale de Home Assistant passe à `2026.12.0` dans `hacs.json`, et la même contrainte est appliquée aux métadonnées de développement (`requirements-dev.txt` et l'extra `dev` de `pyproject.toml`).

**Pourquoi :** HACS n'applique que le plancher de `hacs.json`, mais un plancher utilisateur contredit par les métadonnées de développement ne veut rien dire : l'environnement qui sert à vérifier l'intégration tournerait sur un cœur plus ancien que celui qu'on prétend supporter. Les deux valeurs sont donc relevées ensemble plutôt que laissées divergentes.

**Conséquences assumées :**

- Une installation dont le cœur est antérieur à `2026.12.0` ne peut plus installer ni mettre à jour l'intégration. C'est le sens même d'un plancher : il est annoncé comme rupture.
- Le plancher devient supérieur à celui de `versatile_thermostat` (`2026.11.0`), donc l'intégration ne peut pas être installée sur un cœur qui accueille encore VTherm. C'est intentionnel : le plancher décrit le cœur réellement testé, pas le plus bas cœur théorique.
- Les environnements de test disponibles aujourd'hui (`.venv` du dépôt en `2026.10.4`, serveur de test externe en `2026.11.0`) ne satisfont plus le plancher. La vérification exige donc un environnement en `2026.12.0` ; pour autant, aucune instance Home Assistant n'est démarrée : tout passe par le harnais en processus, reconstruit depuis les métadonnées déclarées.

**Blocage levé — correction d'une conclusion antérieure.** Une première analyse avait conclu que le harnais `pytest-homeassistant-custom-component` n'avait publié aucune version pour `2026.12`, et que la suite de tests resterait donc inexécutable. **Cette conclusion est fausse et est corrigée ici** : Home Assistant publie désormais son propre harnais, `pytest-homeassistant`, dont la version `2026.12.2` épingle `homeassistant==2026.12.2`. Une résolution de `homeassistant>=2026.12.0` avec `pytest-homeassistant>=2026.12.0` aboutit, sans conflit. Le plancher relevé et un environnement de test fonctionnel sont donc compatibles ; le changement migre vers ce harnais plutôt que de reporter la vérification. La décision est détaillée en D12.

**Alternative écartée :** ne relever que le plancher HACS en laissant le pin de développement en `2026.4.1`. Elle garde les tests exécutables, mais déclare un support que l'environnement de vérification ne peut pas démontrer, et laisse une divergence silencieuse entre deux fichiers qui décrivent la même compatibilité. Cette alternative perd son intérêt dès lors que le harnais issu du cœur suit le plancher.

### D12 - Environnement de test : ni conteneur, ni instance locale, ni harnais historique

Le conteneur de développement est supprimé et remplacé par un environnement virtuel local reproductible. La tâche d'espace de travail qui démarrait une instance Home Assistant locale est supprimée avec l'état runtime qu'elle écrivait. Le harnais `pytest-homeassistant-custom-component` est remplacé par `pytest-homeassistant`, le harnais publié avec le cœur.

**Pourquoi supprimer l'instance locale :** elle ne sert à rien de vérifiable ici. Aucun test ne s'y connecte, elle exige un port libre et une configuration maintenue à part, et elle ne prouve rien que la suite ne prouve pas déjà : les tests simulent Home Assistant en processus, avec le registre d'appareils, les entités et le bus d'événements du cœur. La conserver laisse croire qu'une vérification manuelle est nécessaire, alors que toute la recette est exprimée en tests automatisés. La supprimer supprime aussi l'état runtime correspondant de l'exclusion du contrôle de version, devenu sans objet.

**Pourquoi supprimer le conteneur :** il ne sert plus à rien de vérifiable. Il n'est invoqué que par une seule tâche de l'espace de travail, aucun document du dépôt ne le mentionne, et il embarque un interpréteur et une installation Python parallèles à ceux du poste. Il ajoute donc une seconde définition de l'environnement à maintenir, sans être la source de vérité des tests : l'intégration continue n'en dépend pas non plus. Le supprimer laisse une seule définition de l'environnement, celle des métadonnées de dépendances.

**Pourquoi l'environnement virtuel :** il est reconstructible depuis les seules métadonnées déclarées, il suit le plancher de Home Assistant, et il est le seul endroit où la version de l'interpréteur est réellement contrainte. Il est exclu du contrôle de version pour rester un artefact local, et non un contenu du dépôt.

**Pourquoi le harnais issu du cœur :** l'ancien paquet est un paquet tiers qui réépingle une version unique du cœur à chaque publication et prend du retard sur les versions mensuelles ; c'est précisément ce qui avait produit le blocage apparent de D11. Le paquet publié avec le cœur n'a pas ce décalage par construction. Le remplacement est mécanique côté imports, mais il déplace trois responsabilités qu'il faut traiter explicitement.

**Conséquences assumées :**

- **Répertoire de configuration de test.** L'ancien paquet embarquait son propre répertoire de configuration de test, résolu relativement au paquet. Le nouveau le résout relativement au dépôt et n'en embarque aucun : le répertoire de test doit donc être fourni par le dépôt, ou son emplacement déclaré. Sans cela, la suite s'exécute avec un répertoire absent. C'est une condition de réussite de la migration, pas un détail de réglage.
- **Options de la commande de tests.** L'ancien paquet apportait des greffons supplémentaires, dont celui qui fournit l'option de délai d'expiration utilisée par l'intégration continue. Le nouveau ne les apporte pas : toute option invoquée doit donc correspondre à une dépendance déclarée, sous peine d'un échec de la commande de tests pour argument inconnu.
- **Version Python minimale.** Le nouveau harnais exige une version Python plus récente que celle déclarée aujourd'hui. Le plancher est relevé en conséquence, ce qui est cohérent avec un cœur `2026.12`.
- **Outils de l'intégration continue.** Le formateur est invoqué par l'intégration continue mais n'est déclaré nulle part, et un autre outil est déclaré sans être jamais invoqué. Les deux sont alignés pour qu'un environnement reconstruit depuis les métadonnées suffise à rejouer les contrôles.

**Alternative écartée :** conserver l'ancien harnais et un cœur de développement plus ancien. Elle garde la suite exécutable sans migration, mais l'environnement de vérification ne tourne alors plus sur le cœur que l'intégration prétend supporter, et le plancher de D11 devient invérifiable.

### D13 - Alignement des versions de composants

Les contraintes de version sont portées aux dernières versions publiées, et une même contrainte porte la même valeur partout où elle est déclarée.

**Pourquoi :** trois fichiers décrivent aujourd'hui la version de `vtherm_api`, dont deux annoncent un plancher très inférieur à ce que le code exige et le troisième épingle une branche de développement. Un plancher plus bas que la réalité ne protège pas l'utilisateur : il déplace l'échec du moment de l'installation vers le moment du démarrage. De même, un formateur invoqué par l'intégration continue sans être déclaré rend un environnement reconstruit incapable de rejouer les contrôles.

**Conséquences assumées :**

- **Dépendance d'exécution.** Relever la contrainte de `vtherm_api` est une rupture pour les installations existantes, déjà annoncée par la proposition.
- **Outils de développement.** Les outils invoqués par l'intégration continue sont déclarés. Ceux qui sont déclarés sans être invoqués restent déclarés : ils servent au poste local, et les retirer ne relève pas de ce changement.
- **Formatage.** Un formateur plus récent peut reformater du code existant. L'alignement porte sur la version déclarée, pas sur une réécriture de masse : le formatage du code existant est un contrôle du dépôt, pas une conséquence mécanique du changement de version. Le contrôle invoqué par l'intégration continue est en outre rendu **en lecture seule** : un contrôle qui réécrit le code ne peut pas signaler d'écart, donc ne peut pas échouer, et ne prouve rien. Constat : quatre fichiers du dépôt ne sont déjà pas conformes, sous l'ancienne comme sous la nouvelle version du formateur — l'écart est antérieur au changement et reste du ressort du dépôt.

**Alternative écartée :** laisser chaque fichier porter sa propre contrainte et n'aligner que celui du manifeste. Elle évite de toucher aux métadonnées de développement, mais reconduit exactement la divergence que ce changement corrige, et laisse un environnement de test construit sur une contrainte que le manifeste n'autorise pas.

## Risks / Trade-offs

- **Un appareil supplémentaire par entrée** → assumé et justifié par D1 : c'est la condition de l'énumération. Le nom de l'appareil reprend celui de l'entrée pour rester lisible.
- **Le contexte du panneau peut manquer de registres** → repli explicite (D3) : état vide pour le widget global, widget masqué pour le thermostat. Aucun tableau partiel.
- **Le changement de cible n'est pas annulable** → le refus est explicite et n'écrit rien ; la valeur précédente reste en place et l'ancienne cible peut être resélectionnée.
- **Un titre personnalisé serait écrasé par la régénération** → aucun champ de titre libre n'existe (D6) ; le point est consigné pour une évolution future.
- **Le bundle peut diverger de ses sources** → le bundle est livré dans le même changement et la stabilité de compilation est vérifiée avant livraison.
- **Un `vtherm_api` trop ancien empêche le démarrage** → c'est le comportement voulu d'un plancher honnête ; la rupture est annoncée dans la proposition et les notes de version.
- **Le plancher `2026.12.0` exclut des utilisateurs** → assumé (D11) : HACS refuse l'installation et la mise à jour sur un cœur antérieur. La rupture est annoncée explicitement plutôt que découverte à la mise à jour.
- **Le harnais de test change de paquet** → assumé (D12) : le remplacement est mécanique pour les imports, et les deux conséquences non mécaniques sont traitées dans le même changement — répertoire de configuration de test à fournir, et options de la commande de tests à couvrir par une dépendance déclarée.
- **Le nouveau harnais impose une version Python plus récente** → assumée (D12) : le plancher Python est relevé en conséquence, ce qui reste cohérent avec un cœur `2026.12` et ne concerne que le développement, pas les utilisateurs de l'intégration.
- **Un formateur plus récent reformaterait du code existant** → hors périmètre (D13) : l'alignement porte sur la version déclarée ; le formatage du code existant reste un contrôle du dépôt et n'est pas modifié par ce changement. Le contrôle est de plus rendu en lecture seule, sans quoi il ne peut pas signaler d'écart.
- **Un contrôle qualité de l'intégration continue incapable d'échouer** → le contrôle de formatage réécrit aujourd'hui le code au lieu de le vérifier. Rendu en lecture seule, il rapporte un écart au lieu de le masquer ; les quatre fichiers déjà non conformes deviennent alors visibles et relèvent d'un traitement du dépôt.
- **Un enregistrement refusé pour incompatibilité de version du dashboard** → journalisé, sans bloquer l'entrée ni la réplication : la perte se limite aux surfaces de consultation.
- **Un widget global qui écrit par lui-même surprend** → l'écriture est limitée à une bascule déjà connue par ailleurs, et chaque ligne n'agit que sur sa propre réplication.

## Migration Plan

1. Relever le plancher de `vtherm_api`, ajouter les dépendances facultatives et monter la version du manifeste, en gardant la cohérence avec le paquet Python. Relever dans le même temps la version minimale de Home Assistant à `2026.12.0` (D11), puis aligner les contraintes de composants sur les dernières versions publiées (D13).
2. Supprimer le conteneur de développement, supprimer la tâche d'espace de travail qui démarrait une instance Home Assistant locale ainsi que l'état runtime qu'elle écrivait, réécrire la tâche de tests pour viser l'environnement virtuel local, exclure cet environnement du contrôle de version, et remplacer le harnais de test par celui issu du cœur avec ses dépendances et son répertoire de configuration de test (D12). La suite de tests doit repasser au vert avant d'ajouter du code.
3. Ajouter l'appareil propre et l'entité d'état. Aucune migration de registre n'est nécessaire : l'interrupteur conserve son identifiant unique, il gagne seulement un appareil.
4. Ajouter le service des ressources statiques et l'enregistrement compté par entrée, avec repli silencieux en l'absence du dashboard. À ce stade, l'intégration se comporte exactement comme avant lorsque le dashboard est absent.
5. Ajouter le flux d'options et la commande d'écriture du climat cible. Les entrées existantes restent valides : aucune donnée n'est réinterprétée.
6. Livrer les contributions d'interface et le bundle, puis vérifier le widget en lecture seule par les tests de rendu avant d'activer les surfaces d'écriture.

**Retour arrière :** retirer le module et l'enregistrement, puis restaurer le plancher de dépendance précédent, suffit à revenir au comportement actuel. Les appareils créés restent dans le registre mais deviennent orphelins et sont supprimables ; aucun état de réplication n'est stocké dans le nouvel appareil, donc aucune perte fonctionnelle.

**Compatibilité :** aucune entrée existante ne change d'identité, aucun `entity_id` n'est renommé, aucune paire configurée n'est invalidée.
