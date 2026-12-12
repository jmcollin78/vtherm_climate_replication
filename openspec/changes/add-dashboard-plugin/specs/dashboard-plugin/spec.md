# Spec Delta

## Purpose

Décrit comment l'intégration se présente au panneau Versatile Thermostat : elle sert ses propres ressources d'interface, s'enregistre auprès du dashboard sans doublon et sans dépendre de sa présence, et se retire proprement quand plus aucune entrée ne l'utilise.

## ADDED Requirements

### Requirement: Indépendance vis-à-vis du dashboard

L'intégration SHALL fonctionner normalement lorsque `vtherm_dashboard` n'est pas installé, et SHALL alors se comporter comme si aucune surface d'interface n'existait : chargement des entrées, réplication et interrupteur inchangés, aucune erreur ni avertissement lié à la seule absence du dashboard.

#### Scenario: Dashboard absent

- **GIVEN** `vtherm_dashboard` n'est pas installé
- **WHEN** Home Assistant démarre avec une entrée de réplication chargée
- **THEN** l'entrée se charge, la réplication est active et aucun avertissement n'est journalisé à cause du dashboard absent

#### Scenario: Dashboard installé après coup

- **GIVEN** une entrée de réplication est chargée sans dashboard
- **WHEN** `vtherm_dashboard` est installé puis Home Assistant redémarre
- **THEN** le plugin d'interface est enregistré et ses contributions sont disponibles

### Requirement: Ressources d'interface servies par l'intégration

L'intégration SHALL servir elle-même le module d'interface qu'elle déclare, sous une URL propre à son domaine, avec une URL versionnée par la version de l'intégration afin qu'une mise à jour invalide le cache du navigateur. Le module SHALL être servi comme module ES et SHALL embarquer ses dépendances, sans requête vers un tiers.

#### Scenario: Module servi

- **WHEN** le module d'interface de l'intégration est demandé à son URL
- **THEN** il est renvoyé avec un type de contenu JavaScript et se charge comme module ES

#### Scenario: Version dans l'URL

- **WHEN** la version de l'intégration change
- **THEN** l'URL déclarée du module change aussi, de sorte qu'un navigateur ayant l'ancien module en cache charge le nouveau

### Requirement: Enregistrement à la première entrée

L'intégration SHALL enregistrer son plugin d'interface au chargement de la première entrée de réplication, et SHALL ne l'enregistrer qu'une fois même lorsque plusieurs entrées sont chargées.

#### Scenario: Une seule entrée

- **WHEN** la première entrée de réplication est chargée
- **THEN** le plugin d'interface est enregistré une fois auprès du dashboard

#### Scenario: Plusieurs entrées

- **GIVEN** une entrée est déjà chargée
- **WHEN** une deuxième entrée de réplication est chargée
- **THEN** le plugin n'est pas enregistré une seconde fois et aucune erreur n'est signalée

### Requirement: Désenregistrement à la dernière entrée

L'intégration SHALL désenregistrer son plugin d'interface uniquement lorsque la dernière entrée de réplication est déchargée, et SHALL le réenregistrer si une entrée est de nouveau chargée ensuite.

#### Scenario: Déchargement partiel

- **GIVEN** deux entrées de réplication sont chargées
- **WHEN** une seule des deux est déchargée
- **THEN** le plugin d'interface reste enregistré et ses contributions restent disponibles

#### Scenario: Déchargement complet puis rechargement

- **GIVEN** une entrée de réplication est la dernière chargée
- **WHEN** elle est déchargée puis chargée à nouveau
- **THEN** le plugin est désenregistré au déchargement et de nouveau enregistré au chargement suivant

### Requirement: Compatibilité de version déclarée

L'intégration SHALL déclarer une dépendance `vtherm_api` dont la version minimale est celle qui fournit l'enregistrement de plugin d'interface réellement utilisé, et SHALL déclarer `vtherm_dashboard` comme dépendance de démarrage facultative.

#### Scenario: Plancher de dépendance honnête

- **WHEN** le manifeste est lu
- **THEN** la contrainte sur `vtherm_api` exclut les versions dépourvues de l'enregistrement de plugin d'interface

#### Scenario: Dépendance facultative déclarée

- **WHEN** le manifeste est lu
- **THEN** `vtherm_dashboard` figure dans les dépendances de démarrage facultatives et non dans les dépendances obligatoires

#### Scenario: Version de dashboard incompatible

- **GIVEN** le dashboard installé est hors de l'intervalle de versions accepté par l'intégration
- **WHEN** l'intégration tente d'enregistrer son plugin
- **THEN** l'échec est journalisé sans empêcher le chargement de l'entrée ni la réplication
