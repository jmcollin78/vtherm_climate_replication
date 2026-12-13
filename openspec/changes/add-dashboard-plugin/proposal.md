# Proposal

## Why

L'intégration est aujourd'hui invisible depuis le panneau Versatile Thermostat : aucune surface d'interface, aucun moyen de voir l'état d'une réplication ni de l'activer sans passer par les réglages Home Assistant. Or c'est précisément dans ce panneau que les utilisateurs de Versatile Thermostat consultent et règlent leurs thermostats.

Le manifeste déclare par ailleurs `vtherm_api>=0.2.0`, alors que l'API d'enregistrement de plugin d'interface n'existe que depuis `0.11.0` : la contrainte actuelle ne garantit rien et laisserait l'intégration échouer silencieusement chez un utilisateur dont la version installée est trop ancienne.

Enfin, le changement de climat cible n'est possible qu'en supprimant puis recréant l'entrée, ce qui perd l'état de l'interrupteur et oblige à reconstruire une réplication.

## What Changes

- Déclarer un plugin d'interface auprès de `vtherm_dashboard` : service des ressources statiques du composant, enregistrement au premier chargement d'entrée et désenregistrement au dernier déchargement, avec repli silencieux lorsque le dashboard n'est pas installé.
- Exposer, pour chaque entrée, un appareil propre au plugin et une entité d'état portant le climat physique et le climat cible, afin que l'interface puisse rapprocher un thermostat Versatile Thermostat des réplications qui le ciblent et énumérer toutes les réplications.
- Ajouter un widget de lecture seule dans l'onglet du thermostat cible : paire source vers cible, mode et préréglage des deux climates, consigne et température, état de la réplication.
- Ajouter une carte de configuration dans l'onglet du thermostat cible : bascule d'activation et changement du climat cible. La source reste immuable.
- Ajouter un widget global dans `Dashboard > Overview` présentant toutes les réplications dans un tableau (source, cible, consigne, température, modes source et cible), avec une bascule d'activation par ligne.
- Ajouter un flux d'options permettant de changer la cible d'une entrée existante sans la recréer.
- **BREAKING** : relever le plancher de dépendance à `vtherm_api>=0.14.1` et déclarer `after_dependencies` sur `http` et `vtherm_dashboard`. Une installation dont `vtherm_api` est plus ancien devra mettre à jour cette dépendance.
- Remplacer le harnais `pytest-homeassistant-custom-component` par `pytest-homeassistant`, désormais publié avec le cœur, et supprimer le conteneur de développement au profit d'un environnement virtuel local reproductible.

## Capabilities

### New Capabilities

- `dashboard-plugin`: déclaration et enregistrement du plugin d'interface auprès du dashboard, service des ressources statiques, cycle de vie de l'enregistrement au fil des entrées, et comportement lorsque le dashboard est absent ou incompatible.
- `replication-identity`: device propre à chaque entrée de réplication et entité d'état exposant la paire de climates, constituant la surface d'identification dont l'interface a besoin pour retrouver les réplications d'un thermostat et pour les énumérer toutes.
- `replication-overview`: surfaces de consultation en lecture seule — le widget dans l'onglet du thermostat cible et le widget global dans `Dashboard > Overview` listant toutes les réplications avec, pour chacune, la source, la cible, la consigne, la température et les modes des deux climates.
- `replication-dashboard-controls`: surfaces d'action du dashboard — la carte de configuration dans l'onglet du thermostat cible (bascule d'activation et changement de la cible) et la bascule d'activation par ligne du widget global, toutes deux écrivant immédiatement sans brouillon.

### Modified Capabilities

- `integration-lifecycle`: ajouter les dépendances de chargement, le service des ressources statiques, relever la version minimale de Home Assistant à `2026.12.0`, exiger que le plancher déclaré de `vtherm_api` soit réellement compatible avec les fonctions utilisées, et remplacer le conteneur de développement par un environnement virtuel local reproductible utilisant le harnais de test issu du cœur.
- `replication-configuration`: ajouter la modification de la cible d'une entrée existante et l'immuabilité du climat physique une fois l'entrée créée.
- `replication-switch`: rattacher l'interrupteur au device de l'entrée et régénérer son nom lorsque la cible change.

## Impact

- Manifeste : `requirements`, `after_dependencies`, montée de version, cohérence avec le paquet Python.
- `custom_components/vtherm_climate_replication/__init__.py` : service des ressources statiques, enregistrement et désenregistrement du plugin, comptage des entrées chargées.
- Nouvelle plateforme `sensor` exposant l'entité d'état par entrée, en plus de la plateforme `switch`.
- `switch.py` : rattachement au device de l'entrée.
- `config_flow.py` : nouveau flux d'options pour le changement de cible, avec régénération du titre.
- Nouvelle surface WebSocket réservée aux administrateurs pour la lecture et l'écriture des paramètres éditables.
- Nouveau projet `ui/` (TypeScript, Vite, Vitest) et bundle compilé livré dans `custom_components/vtherm_climate_replication/www/`. Aucune étape Node n'existe en intégration continue : le bundle est versionné avec ses sources.
- Traductions françaises et anglaises des widgets, de la carte et des messages d'erreur.
- Dépendance externe : `vtherm_api>=0.14.1` et `vtherm_dashboard` (facultatif à l'exécution).
- Plancher Home Assistant relevé à `2026.12.0` dans `hacs.json`, `pyproject.toml` et `requirements-dev.txt`, avec un test de manifeste qui vérifie la valeur et non seulement sa présence.
- Outillage de développement : suppression du conteneur de développement, ajout d'un environnement virtuel local exclu du contrôle de version, suppression de la tâche de lancement d'une instance Home Assistant locale et de l'état runtime qu'elle écrivait, remplacement de `pytest-homeassistant-custom-component` par `pytest-homeassistant`, relèvement de la version Python minimale à celle qu'exige ce harnais, et déclaration des outils invoqués par l'intégration continue mais absents des dépendances de développement.
- Validation par les tests automatisés sur un environnement Home Assistant simulé : aucune instance Home Assistant locale n'est démarrée, ni par l'espace de travail, ni par l'intégration continue.

## Ruptures

- **Installation sur Home Assistant antérieur à `2026.12.0` impossible.** HACS refuse l'installation et la mise à jour d'une version dont le plancher dépasse le cœur installé. Les utilisateurs restés en deçà doivent d'abord mettre à jour Home Assistant.
- **Migration obligatoire du harnais de test.** `pytest-homeassistant-custom-component` est abandonné au profit de `pytest-homeassistant`, désormais publié avec le cœur. Le remplacement est mécanique pour les imports, mais il change deux choses : les utilitaires proviennent du module `common` du nouveau harnais, et le répertoire de configuration de test n'est plus fourni par le paquet. Les fichiers de test et les dépendances de développement doivent donc être repris dans le même changement.
- **`vtherm_api` plus ancien que le plancher requis** empêche le démarrage de l'intégration, comme pour toute dépendance obligatoire non satisfaite.
