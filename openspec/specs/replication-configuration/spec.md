# replication-configuration Specification

## Purpose

Décrit le parcours de configuration en interface utilisateur qui crée une paire de réplication entre un thermostat physique et un climate Versatile Thermostat cible, et les refus qui empêchent une paire inutilisable ou redondante.

## Requirements

### Requirement: Saisie de la paire de climates

Le flux de configuration SHALL présenter un formulaire unique demandant le climate du thermostat physique et le climate Versatile Thermostat cible, les deux champs étant obligatoires et limités au domaine `climate`.

#### Scenario: Formulaire initial

- **WHEN** l'utilisateur lance l'ajout de l'intégration
- **THEN** un formulaire `user` s'affiche avec les champs `physical_climate` et `target_climate`, tous deux obligatoires

#### Scenario: Paires acceptées

- **WHEN** l'utilisateur valide `climate.physical` comme thermostat physique et `climate.vtherm` comme cible
- **THEN** une entrée est créée, intitulée `climate.physical -> climate.vtherm`, avec les deux entités en données

### Requirement: Refus des entités identiques

Le flux SHALL refuser une paire dont le thermostat physique et le climate cible sont la même entité, en réaffichant le formulaire avec l'erreur `same_climate`.

#### Scenario: Même entité des deux côtés

- **WHEN** l'utilisateur choisit `climate.same` dans les deux champs
- **THEN** aucune entrée n'est créée et le formulaire réaffiche l'erreur `same_climate`

### Requirement: Refus des paires déjà configurées

Le flux SHALL interrompre la création lorsqu'une entrée existante porte exactement la même paire de thermostat physique et de climate cible, avec la raison d'interruption `already_configured`, et SHALL autoriser les autres combinaisons.

#### Scenario: Paire déjà présente

- **GIVEN** une entrée existante pour `climate.physical` vers `climate.vtherm`
- **WHEN** l'utilisateur soumet à nouveau cette même paire
- **THEN** le flux s'interrompt avec la raison `already_configured` et aucune entrée supplémentaire n'est créée

#### Scenario: Même thermostat physique vers une autre cible

- **GIVEN** une entrée existante pour `climate.physical` vers `climate.vtherm`
- **WHEN** l'utilisateur soumet `climate.physical` vers `climate.vtherm2`
- **THEN** une nouvelle entrée est créée

#### Scenario: Plusieurs paires indépendantes

- **WHEN** plusieurs paires distinctes sont configurées
- **THEN** chaque paire crée son entrée, son contrôleur de réplication et son interrupteur, indépendamment des autres

### Requirement: Messages traduits

Le formulaire, l'erreur `same_climate` et l'interruption `already_configured` SHALL être présentés dans la langue de l'utilisateur, avec au minimum les traductions anglaise et française.

#### Scenario: Utilisateur francophone

- **WHEN** Home Assistant est configuré en français et que l'utilisateur ouvre le formulaire
- **THEN** les libellés, l'erreur et l'interruption s'affichent en français
