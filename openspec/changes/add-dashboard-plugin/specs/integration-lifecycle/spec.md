# Spec Delta

## MODIFIED Requirements

### Requirement: Plateforme unique et isolation par entrée

Au chargement d'une entrée, le système SHALL exposer uniquement les plateformes `switch` et `sensor`, et maintenir un état d'activation et une réplication indépendants par entrée de configuration. La plateforme `sensor` SHALL ne publier que l'identité de la réplication et son état d'activation.

#### Scenario: Entrée chargée avec réplication active par défaut

- **GIVEN** une entrée portant `climate.physical` et `climate.vtherm`
- **WHEN** l'entrée est chargée
- **THEN** la réplication est active par défaut pour cette entrée et son interrupteur est créé sur la plateforme `switch`

#### Scenario: Entités d'identité créées au chargement

- **GIVEN** une entrée portant `climate.physical` et `climate.vtherm`
- **WHEN** l'entrée est chargée
- **THEN** une entité de la plateforme `sensor` est créée pour cette entrée et expose le climat physique, le climat cible et l'état d'activation

#### Scenario: Entrées indépendantes

- **WHEN** plusieurs entrées sont chargées et que l'une est suspendue ou déchargée
- **THEN** les autres entrées continuent de répliquer indépendamment leurs propres entités climate

#### Scenario: Aucune autre plateforme exposée

- **WHEN** l'entrée est chargée
- **THEN** seules les plateformes `switch` et `sensor` créent des entités pour cette entrée

### Requirement: Compatibilité déclarée

L'intégration SHALL déclarer dans son manifeste son domaine `vtherm_climate_replication`, une version explicite, la dépendance `vtherm_api` et l'usage d'un flux de configuration, et SHALL déclarer la version minimale de Home Assistant ciblée à `2026.12.0` dans les métadonnées HACS et de développement, avec une version cohérente entre le manifeste et le paquet Python.

#### Scenario: Manifeste cohérent

- **WHEN** le manifeste est lu
- **THEN** `domain` vaut `vtherm_climate_replication`, `version` est renseignée, `config_flow` vaut `true` et `vtherm_api` figure dans `requirements`

#### Scenario: Version minimale de Home Assistant déclarée

- **WHEN** les métadonnées HACS sont lues
- **THEN** la version minimale de Home Assistant vaut `2026.12.0`

#### Scenario: Plancher de développement aligné sur le plancher HACS

- **WHEN** les métadonnées de développement sont lues
- **THEN** la contrainte de version de Home Assistant y est au moins `2026.12.0` et n'autorise aucune version inférieure à celle déclarée pour HACS

#### Scenario: Version d'intégration cohérente

- **WHEN** la version du manifeste est comparée à celle du paquet Python
- **THEN** les deux valeurs coïncident

## ADDED Requirements

### Requirement: Dépendances de démarrage facultatives

Le manifeste SHALL déclarer le serveur HTTP de Home Assistant et l'intégration du panneau de bord en dépendances de démarrage facultatives, et non en dépendances obligatoires.

#### Scenario: Dépendances facultatives déclarées

- **WHEN** le manifeste est lu
- **THEN** `http` et `vtherm_dashboard` figurent en dépendances de démarrage facultatives tandis que la liste des dépendances obligatoires ne les contient pas

### Requirement: Plancher de dépendance vérifiable

La contrainte de version déclarée sur `vtherm_api` SHALL être au moins égale à la version qui fournit l'enregistrement d'un plugin d'interface, afin qu'une installation satisfaisant le manifeste ne puisse pas échouer faute de cette fonction.

#### Scenario: Plancher honnête

- **WHEN** la contrainte de version de `vtherm_api` du manifeste est lue
- **THEN** elle exclut les versions dépourvues de l'enregistrement de plugin d'interface

### Requirement: Développement local sans conteneur ni instance

Le dépôt SHALL ne plus fournir de conteneur de développement et SHALL fournir à la place les moyens d'exécuter les tests de l'intégration sur le poste local. Toute tâche d'espace de travail qui invoquait ce conteneur SHALL être réécrite pour utiliser l'environnement local, et aucune tâche d'espace de travail SHALL démarrer une instance Home Assistant.

#### Scenario: Conteneur de développement absent

- **WHEN** l'arborescence du dépôt est inspectée
- **THEN** aucun fichier de conteneur de développement n'y figure

#### Scenario: Aucune référence résiduelle au conteneur

- **WHEN** les fichiers de l'espace de travail sont inspectés
- **THEN** aucune commande exécutée ne référence un script ni une image du conteneur de développement

#### Scenario: Aucune tâche ne démarre Home Assistant

- **WHEN** les tâches de l'espace de travail sont listées
- **THEN** aucune ne démarre une instance Home Assistant

#### Scenario: Exécution des tests sur le poste

- **WHEN** la tâche de tests est exécutée sur le poste
- **THEN** elle exécute la suite avec l'interpréteur de l'environnement local, sans démarrer d'instance Home Assistant

### Requirement: Environnement virtuel local reproductible

Le dépôt SHALL fournir un environnement virtuel local reproductible pour exécuter les tests. Cet environnement SHALL être exclu du contrôle de version, SHALL être reconstructible depuis les seules métadonnées de dépendances déclarées et SHALL installer une version de Home Assistant satisfaisant le plancher déclaré.

#### Scenario: Environnement exclu du contrôle de version

- **WHEN** les fichiers suivis par le contrôle de version sont listés
- **THEN** le répertoire de l'environnement virtuel local n'y figure pas

#### Scenario: Reconstruction depuis les métadonnées

- **GIVEN** un arbre de travail sans environnement virtuel
- **WHEN** l'environnement est recréé à partir des métadonnées de dépendances déclarées
- **THEN** l'installation aboutit et la version de Home Assistant obtenue satisfait le plancher déclaré

#### Scenario: Interpréteur sélectionné pour l'espace de travail

- **WHEN** la configuration de l'espace de travail est lue
- **THEN** l'interpréteur Python désigné pour le projet est celui de l'environnement virtuel local, et non un interpréteur système

### Requirement: Harnais de test issu du cœur

L'intégration SHALL utiliser comme unique source d'utilitaires de test le harnais publié avec Home Assistant, sans aucune référence résiduelle à `pytest-homeassistant-custom-component`. La version Python minimale déclarée SHALL satisfaire ce harnais, et chaque option passée par la commande de tests SHALL être fournie par une dépendance déclarée.

#### Scenario: Aucun import du harnais historique

- **WHEN** les fichiers de test sont inspectés
- **THEN** aucun n'importe `pytest_homeassistant_custom_component` et les utilitaires proviennent du module `common` du harnais issu du cœur

#### Scenario: Version Python minimale suffisante

- **WHEN** la version Python minimale déclarée est comparée à celle qu'exige le harnais retenu
- **THEN** elle est supérieure ou égale

#### Scenario: Harnais cohérent avec le plancher de Home Assistant

- **WHEN** les dépendances de développement sont résolues avec le plancher de Home Assistant déclaré
- **THEN** la résolution aboutit et le harnais obtenu épingle une version de Home Assistant qui satisfait ce plancher

#### Scenario: Répertoire de configuration de test disponible

- **WHEN** la suite de tests s'exécute avec le harnais issu du cœur
- **THEN** le répertoire de configuration de test qu'il utilise existe

### Requirement: Versions de composants alignées

Les contraintes de version déclarées SHALL correspondre aux dernières versions publiées au moment du changement et SHALL être cohérentes entre le manifeste et les métadonnées de développement. Tout outil invoqué par l'intégration continue SHALL figurer parmi les dépendances déclarées.

#### Scenario: Contrainte de dépendance d'exécution identique partout

- **WHEN** le manifeste et les métadonnées de développement sont lus
- **THEN** la contrainte de `vtherm_api` y est identique et n'autorise aucune version antérieure à la dernière publiée

#### Scenario: Outils de l'intégration continue déclarés

- **WHEN** chaque outil invoqué par l'intégration continue est comparé aux dépendances de développement déclarées
- **THEN** chacun y figure

#### Scenario: Contraintes mutuellement résolubles

- **WHEN** les dépendances de développement sont résolues ensemble
- **THEN** aucune contrainte déclarée n'entre en conflit avec une autre

#### Scenario: Contrôle de formatage en lecture seule

- **WHEN** le contrôle de formatage du dépôt est exécuté
- **THEN** il rapporte l'état du code sans réécrire les fichiers, et son résultat dépend de la conformité du code
