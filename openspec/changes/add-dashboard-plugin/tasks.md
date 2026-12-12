# Tasks

## 1. Manifeste et plancher de dépendance

- [ ] 1.1 Relever la contrainte de `vtherm_api` au plancher qui fournit l'enregistrement de plugin d'interface, ajouter `http` et `vtherm_dashboard` en dépendances de démarrage facultatives, et monter la version du manifeste ; vérifier que `pytest tests/test_manifest.py` passe et que le manifeste reste cohérent avec la version exposée par le paquet Python
- [ ] 1.2 Ajouter au manifeste un contrôle de test que le plancher de `vtherm_api` exclut les versions dépourvues de l'enregistrement d'interface et que `vtherm_dashboard` n'apparaît pas dans les dépendances obligatoires ; vérifier que `pytest tests/test_manifest.py` échoue si l'une des deux assertions est inversée
- [ ] 1.3 Documenter les ruptures dans les notes de version et le journal des changements, en incluant le plancher de dépendance et le plancher de Home Assistant ; vérifier que la version annoncée correspond à celle du manifeste
- [ ] 1.4 Relever la version minimale de Home Assistant à `2026.12.0` dans `hacs.json`, dans `requirements-dev.txt` et dans l'extra `dev` de `pyproject.toml`, puis renforcer `test_hacs_declares_min_homeassistant_version` pour qu'il vérifie la valeur exacte et la cohérence entre les trois fichiers au lieu de la seule présence de la clé ; vérifier que `pytest tests/test_manifest.py` passe et échoue si l'une des trois valeurs est abaissée sous `2026.12.0`
- [ ] 1.5 Remplacer le harnais de test `pytest-homeassistant-custom-component` par `pytest-homeassistant` dans `requirements-dev.txt`, relever `requires-python` à la version minimale qu'exige ce harnais, remplacer les imports des utilitaires de test dans `tests/test_climate_replication.py`, `tests/test_config_flow.py` et `tests/test_init.py` par ceux du module `common` du nouveau harnais, déclarer dans les dépendances de développement les greffons dont la commande de tests de l'intégration continue dépend et qui ne sont plus apportés par le harnais, et fournir le répertoire de configuration de test que le nouveau harnais ne livre pas ; vérifier que `pip install -r requirements-dev.txt` aboutit sans conflit, que `pytest -q` rend les mêmes tests au vert qu'avant la migration, et qu'aucun fichier ne référence plus l'ancien paquet
- [ ] 1.6 Supprimer le répertoire du conteneur de développement, réécrire la tâche d'espace de travail qui l'invoquait pour lancer Home Assistant avec l'interpréteur de l'environnement virtuel local, et faire pointer l'interpréteur Python par défaut du projet sur cet environnement plutôt que sur un interpréteur système ; vérifier qu'aucun fichier de l'espace de travail ne référence plus le conteneur supprimé et que la tâche de lancement démarre bien Home Assistant
- [ ] 1.7 Ajouter l'environnement virtuel local aux exclusions du contrôle de version, puis le reconstruire depuis les seules métadonnées déclarées ; vérifier que `git status` reste propre après reconstruction et que l'interpréteur de l'environnement satisfait le plancher de Home Assistant
- [ ] 1.8 Aligner les contraintes de `vtherm_api` sur la dernière version publiée dans tous les fichiers qui la déclarent, et déclarer dans les dépendances de développement le formateur invoqué par l'intégration continue ; rendre ce contrôle de formatage en lecture seule, puisqu'une invocation qui réécrit le code ne peut pas signaler d'écart et réussit donc toujours ; vérifier que `pytest tests/test_manifest.py` passe, qu'une recherche ne trouve plus de contrainte divergente entre le manifeste, les métadonnées de développement et les métadonnées du paquet, et que le contrôle de formatage réussit sur un code conforme et échoue sur un code volontairement mal formaté

## 2. Identité de la réplication

- [ ] 2.1 Rattacher l'interrupteur existant à un appareil propre à l'entrée, identifié par le couple domaine et identifiant d'entrée, en conservant son identifiant unique et son icône ; vérifier dans le registre d'appareils d'une instance réelle qu'un appareil est créé par entrée et que l'interrupteur y figure
- [ ] 2.2 Ajouter la plateforme `sensor` et l'entité d'état par entrée publiant le climat physique, le climat cible et l'état d'activation, avec un nom technique stable et des traductions françaises et anglaises ; vérifier que `pytest tests/test_sensor_identity.py` passe et que l'entité expose les trois valeurs attendues
- [ ] 2.3 Rattacher l'entité d'état au même appareil que l'interrupteur et vérifier qu'un déchargement de l'entrée ne laisse aucune entité orpheline ; vérifier avec `pytest tests/test_sensor_identity.py` et par observation du registre après déchargement
- [ ] 2.4 Vérifier que l'appareil de la réplication reste distinct de l'appareil du thermostat cible et que son nom reprend celui de l'entrée ; vérifier par observation du registre sur une configuration réelle

## 3. Enregistrement du plugin et ressources statiques

- [ ] 3.1 Enregistrer le plugin auprès de `vtherm_api` au chargement de la première entrée et le désenregistrer au déchargement de la dernière, avec un comptage par entrée résistant au rechargement d'une seule entrée ; vérifier avec `pytest tests/test_ui_plugin.py` couvrant un chargement, un rechargement et un déchargement partiel
- [ ] 3.2 Servir le module d'interface depuis le composant sous une URL propre au domaine, avec la version de l'intégration en paramètre d'URL et les en-têtes de cache désactivés ; vérifier que la route répond en 200 sur l'instance de test et que l'URL change après une montée de version
- [ ] 3.3 Rendre l'absence du panneau de bord non bloquante et silencieuse, y compris lorsque le panneau est retiré après chargement ; vérifier avec `pytest tests/test_ui_plugin.py` et par un démarrage de l'instance de test sans le composant du panneau
- [ ] 3.4 Vérifier qu'une incompatibilité de version déclarée par le panneau n'empêche ni le chargement de l'entrée ni la réplication ; vérifier par observation du journal sur l'instance de test et par un test couvrant l'échec d'enregistrement

## 4. Projet d'interface et widget de lecture seule

- [ ] 4.1 Créer le projet d'interface avec ses sources, sa configuration de compilation, ses tests et son verrou de dépendances ; vérifier que l'installation des dépendances puis la vérification de types et les tests passent
- [ ] 4.2 Écrire le module de découverte pur et synchrone : résolution d'un thermostat vers ses réplications, énumération complète des réplications, et distinction stricte entre valeur absente, zéro, faux et indisponible ; vérifier par des tests unitaires couvrant chaque cas, y compris l'absence des registres
- [ ] 4.3 Enregistrer le plugin côté interface avec le même identifiant qu'en Python, et déclarer le widget dans l'onglet du thermostat cible avec un prédicat de visibilité fondé sur le climat cible ; vérifier par un test d'enregistrement avec un faux hôte et par l'affichage réel du widget sur un thermostat configuré
- [ ] 4.4 Rendre le widget : paire source vers cible, mode et préréglage des deux climates, consigne, température et état de la réplication, avec un tiret pour toute valeur indisponible ou inconnue et des libellés traduits en français et en anglais ; vérifier par capture d'écran sur l'instance de test, dans les deux langues
- [ ] 4.5 Vérifier que le widget ne dessine aucun cadre et n'ajoute aucun élément autour de sa contribution ; vérifier visuellement sur l'instance de test que le rendu est identique aux widgets natifs voisins

## 5. Écriture du climat cible

- [ ] 5.1 Ajouter un flux d'options permettant de changer le climat cible d'une entrée existante, avec validation de la paire, refus d'une source identique à la cible, refus d'une cible déjà utilisée par une autre entrée, et climat physique non modifiable ; vérifier avec `pytest tests/test_config_flow.py` couvrant chaque refus et le succès
- [ ] 5.2 Régénérer le titre de l'entrée et le nom de l'interrupteur après un changement de cible, sans modifier l'identifiant unique ni l'`entity_id` ; vérifier par observation du registre après un changement de cible sur l'instance de test
- [ ] 5.3 Exposer la commande WebSocket de lecture et d'écriture du climat cible, réservée aux administrateurs, validant l'ensemble de la requête avant toute écriture et renvoyant une erreur par champ sans mutation partielle ; vérifier avec `pytest tests/test_websocket_api.py` couvrant le refus d'un non-administrateur, un lot invalide sans écriture et un lot valide appliqué
- [ ] 5.4 Vérifier qu'un changement de cible réussi est réellement appliqué à l'instance active et pas seulement persisté, en contrôlant la réplication effective vers la nouvelle cible ; vérifier par observation sur l'instance de test après une écriture réussie

## 6. Carte de configuration et page globale

- [ ] 6.1 Ajouter la carte de configuration dans l'onglet du thermostat cible : bascule d'activation et changement du climat cible, écriture immédiate sans brouillon ni action de sauvegarde, refus explicite laissant la saisie en place ; vérifier par tests unitaires du composant et par observation sur l'instance de test
- [ ] 6.2 Dessiner la surface de la carte de configuration - fond, bordure, coins arrondis, marge intérieure, largeur maximale - et aligner les actions à droite, en appliquant le même cadre à tous les états, chargement, vide, erreur avec bouton de réessai et succès ; vérifier visuellement sur l'instance de test et par un test couvrant chaque état
- [ ] 6.3 Ajouter la page globale présentant toutes les réplications dans un tableau : thermostat source, thermostat cible, consigne, température, mode et préréglage des deux climates, et bascule d'activation par ligne ; vérifier par tests unitaires du composant et par observation sur une instance portant plusieurs réplications
- [ ] 6.4 Afficher un état vide explicite lorsque les registres d'appareils ou d'entités sont absents, plutôt qu'un tableau partiel, et adapter le tableau aux petits écrans ; vérifier par tests unitaires couvrant l'absence des registres et par observation en fenêtre étroite
- [ ] 6.5 Vérifier que la bascule d'activation de la page globale agit sur la seule réplication de sa ligne, sans rechargement de page, et que son échec est signalé ; vérifier sur l'instance de test avec au moins deux réplications
- [ ] 6.6 Vérifier qu'aucune surface d'écriture n'est exposée hors de l'onglet du thermostat et de la page globale, et qu'aucune configuration centrale n'existe ; vérifier par inspection des contributions déclarées dans le module d'interface

## 7. Distribution et documentation

- [ ] 7.1 Compiler le bundle d'interface dans le répertoire servi par le composant, l'embarquer avec ses dépendances, puis recompiler et vérifier que le résultat est stable ; vérifier que le second build ne produit aucun diff
- [ ] 7.2 Vérifier que l'archive de distribution contient le module compilé et que le module est servi avec le bon type et sans erreur 404 ; vérifier par construction d'une archive locale et par chargement du module dans un navigateur
- [ ] 7.3 Vérifier que le bundle livré correspond bien aux sources présentes dans le dépôt ; vérifier en recompilant depuis un arbre propre et en comparant le résultat au fichier livré
- [ ] 7.4 Documenter l'usage du panneau - surfaces disponibles, prérequis de version incluant la version minimale de Home Assistant `2026.12.0`, absence de configuration centrale, immuabilité du climat physique et changement de cible - dans la documentation de l'intégration, ainsi que la façon de reconstruire l'environnement de développement et de rejouer la suite de tests sans conteneur ; vérifier que les commandes et chemins cités existent réellement, que les commandes documentées s'exécutent sur un environnement reconstruit depuis les métadonnées déclarées, et que la version annoncée correspond à celle de `hacs.json`
- [ ] 7.5 Vérifier que les traductions françaises et anglaises couvrent tous les libellés, statuts et erreurs des nouvelles surfaces ; vérifier par un test de parité des clés entre les deux fichiers de traduction

## 8. Recette d'intégration

- [ ] 8.1 Exécuter la grille de recette en instance réelle sur le serveur de test local remis au cœur minimal `2026.12.0` - panneau absent, accès direct à froid, thermostat compatible, thermostat sans cible compatible, rechargement d'une entrée puis de la dernière, présence de plusieurs plugins d'interface, diagnostics, édition valide, édition invalide, sauvegarde réussie, options préexistantes, compte non administrateur, désactivation puis réactivation de la fonctionnalité, changement de langue, poste et mobile, redémarrage de Home Assistant, mise à jour depuis une version sans carte, mise à jour du bundle - et consigner pour chaque ligne la version observée, le résultat et la preuve
- [ ] 8.2 Exécuter les contrôles du dépôt - le contrôle de formatage, les tests du paquet Python et les tests du projet d'interface - sur un environnement reconstruit depuis les métadonnées déclarées, et consigner leurs résultats ; vérifier que toutes les commandes passent, que le contrôle de formatage rapporte l'état réel du code au lieu de le réécrire silencieusement, et qu'un écart de formatage introduit volontairement le fait échouer

## Workflow follow-up

- Archiver le change après revue et validation de la recette.
- Vérifier le résultat archivé : les exigences modifiées remplacent bien les exigences de base et les nouvelles capacités apparaissent dans les specs principales.
- Vérifier que l'environnement de développement se reconstruit depuis les métadonnées déclarées et que la suite de tests reste au vert, la non-régression devant être prouvée par les tests et non par la seule recette manuelle.
