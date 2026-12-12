# Spec Delta

## MODIFIED Requirements

### Requirement: Saisie de la paire de climates

Le flux de configuration SHALL présenter un formulaire unique demandant le climate du thermostat physique et le climate Versatile Thermostat cible, les deux champs étant obligatoires et limités au domaine `climate`. Le thermostat physique SHALL être figé après la création de l'entrée ; seul le climate cible SHALL rester modifiable sur une entrée existante.

#### Scenario: Formulaire initial

- **WHEN** l'utilisateur lance l'ajout de l'intégration
- **THEN** un formulaire `user` s'affiche avec les champs `physical_climate` et `target_climate`, tous deux obligatoires

#### Scenario: Paires acceptées

- **WHEN** l'utilisateur valide `climate.physical` comme thermostat physique et `climate.vtherm` comme cible
- **THEN** une entrée est créée, intitulée `climate.physical -> climate.vtherm`, avec les deux entités en données

#### Scenario: Modification du climate cible d'une entrée existante

- **GIVEN** une entrée existante pour `climate.physical` vers `climate.vtherm`
- **WHEN** l'utilisateur choisit `climate.vtherm2` comme nouvelle cible
- **THEN** l'entrée conserve son identité et son climat physique, et réplique désormais vers `climate.vtherm2`

#### Scenario: Changement du thermostat physique

- **GIVEN** une entrée existante pour `climate.physical` vers `climate.vtherm`
- **WHEN** l'utilisateur cherche à changer le thermostat physique de cette entrée
- **THEN** aucun moyen de le faire n'est proposé et la seule voie documentée est de supprimer puis de recréer l'entrée

### Requirement: Refus des paires déjà configurées

Le flux SHALL interrompre la création lorsqu'une entrée existante porte exactement la même paire de thermostat physique et de climate cible, avec la raison d'interruption `already_configured`, et SHALL autoriser les autres combinaisons. La modification du climate cible d'une entrée existante SHALL être refusée lorsqu'un autre climate est déjà la cible d'une autre entrée.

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

#### Scenario: Nouvelle cible déjà utilisée

- **GIVEN** `climate.vtherm2` est déjà la cible d'une autre entrée
- **WHEN** l'utilisateur choisit `climate.vtherm2` comme nouvelle cible d'une entrée existante
- **THEN** la modification est refusée avec un message explicite et les deux entrées restent inchangées

### Requirement: Messages traduits

Le formulaire, l'erreur `same_climate`, l'interruption `already_configured` et les refus de modification d'une entrée existante SHALL être présentés dans la langue de l'utilisateur, avec au minimum les traductions anglaise et française.

#### Scenario: Utilisateur francophone

- **WHEN** Home Assistant est configuré en français et que l'utilisateur ouvre le formulaire
- **THEN** les libellés, l'erreur et l'interruption s'affichent en français
