# Spec Delta

## Purpose

Décrit les surfaces d'action que l'intégration ajoute au panneau Versatile Thermostat : une carte de configuration dans l'onglet du thermostat cible et une bascule d'activation par ligne du widget global dans `Dashboard > Overview`. Ces surfaces écrivent immédiatement, sans brouillon, et restent la propriété de l'intégration.

## ADDED Requirements

### Requirement: Carte de configuration dans l'onglet du thermostat cible

L'intégration SHALL ajouter une carte de configuration dans l'onglet de chaque thermostat Versatile Thermostat qui est la cible d'au moins une réplication, et SHALL n'y présenter que les réglages de cette réplication : son activation et son climat cible. La carte SHALL ne présenter aucun réglage global ni aucun réglage d'une autre réplication.

#### Scenario: Carte présente pour un thermostat ciblé

- **GIVEN** `climate.vtherm` est la cible d'une réplication
- **WHEN** l'onglet de `climate.vtherm` est ouvert
- **THEN** la carte de configuration de cette réplication est présente et n'expose que ses propres réglages

#### Scenario: Carte absente pour un thermostat non ciblé

- **GIVEN** `climate.autre` n'est la cible d'aucune réplication
- **WHEN** l'onglet de `climate.autre` est ouvert
- **THEN** la carte de réplication n'apparaît pas

#### Scenario: Aucune configuration centrale

- **WHEN** les surfaces de l'intégration sont parcourues
- **THEN** aucun réglage de réplication n'est proposé ailleurs que dans l'onglet du thermostat cible de cette réplication, à l'exception de la bascule d'activation par ligne du widget global dans `Dashboard > Overview`

### Requirement: Activation et désactivation depuis la carte

La carte de configuration SHALL permettre d'activer et de désactiver la réplication, avec le même effet que l'interrupteur de l'entrée. Une activation SHALL déclencher une resynchronisation de la cible vers l'état du climat physique.

#### Scenario: Désactivation depuis la carte

- **GIVEN** une réplication active
- **WHEN** l'utilisateur la désactive depuis la carte
- **THEN** la réplication cesse de propager les changements du climat physique et l'interrupteur de l'entrée apparaît désactivé

#### Scenario: Activation depuis la carte

- **GIVEN** une réplication désactivée dont la cible a divergé du climat physique
- **WHEN** l'utilisateur l'active depuis la carte
- **THEN** la cible est resynchronisée sur l'état courant du climat physique et l'interrupteur apparaît activé

#### Scenario: Effet visible sur les autres surfaces

- **GIVEN** le widget global dans `Dashboard > Overview` est ouvert sur une autre vue du panneau
- **WHEN** l'activation d'une réplication change depuis la carte
- **THEN** le widget global présente l'état d'activation à jour

### Requirement: Changement du climat cible

La carte de configuration SHALL permettre de désigner un autre climat cible pour une réplication existante, sans supprimer ni recréer l'entrée. Le changement SHALL être refusé, sans rien modifier, si le climat choisi est identique au climat physique ou s'il est déjà la cible d'une autre réplication.

#### Scenario: Changement accepté

- **GIVEN** une réplication de `climate.physical` vers `climate.vtherm_a`
- **WHEN** l'utilisateur choisit `climate.vtherm_b` comme cible
- **THEN** l'entrée réplique désormais vers `climate.vtherm_b`, l'activation en cours est conservée et la cible précédente n'est plus modifiée par cette réplication

#### Scenario: Cible égale à la source

- **GIVEN** une réplication de `climate.physical` vers `climate.vtherm_a`
- **WHEN** l'utilisateur choisit `climate.physical` comme cible
- **THEN** le changement est refusé avec un message explicite et la réplication reste inchangée

#### Scenario: Cible déjà utilisée

- **GIVEN** `climate.vtherm_b` est déjà la cible d'une autre réplication
- **WHEN** l'utilisateur choisit `climate.vtherm_b` comme cible
- **THEN** le changement est refusé avec un message explicite et les deux réplications restent inchangées

#### Scenario: Climat source figé

- **WHEN** la carte de configuration d'une réplication existante est affichée
- **THEN** le climat physique est présenté comme non modifiable et aucun moyen de le changer n'est proposé

### Requirement: Écriture immédiate sans brouillon

Les surfaces d'action SHALL appliquer chaque changement immédiatement, sans étape d'enregistrement ni brouillon à annuler. Une action destructive ou difficile à défaire SHALL demander une confirmation avant d'être appliquée.

#### Scenario: Pas d'étape d'enregistrement

- **WHEN** l'utilisateur agit sur un réglage de la carte ou sur une bascule du widget global
- **THEN** le changement est appliqué sans qu'aucun bouton d'enregistrement ni d'annulation ne soit nécessaire

#### Scenario: Confirmation avant une action difficile à défaire

- **WHEN** une action de la carte ne peut pas être défaite par une action inverse évidente
- **THEN** une confirmation est demandée avant l'application et l'annulation laisse la réplication inchangée

### Requirement: Refus explicite et saisie conservée

Lorsqu'une écriture est refusée, l'intégration SHALL présenter un message d'erreur explicite, SHALL ne modifier aucun réglage et SHALL conserver la saisie de l'utilisateur afin qu'il puisse la corriger.

#### Scenario: Écriture refusée

- **GIVEN** une écriture invalide depuis la carte
- **WHEN** l'intégration la refuse
- **THEN** un message d'erreur explicite est affiché, les réglages restent inchangés et la valeur saisie reste présente pour correction

#### Scenario: Écriture impossible

- **GIVEN** le climat cible choisi n'existe pas ou n'est pas disponible
- **WHEN** l'écriture est tentée
- **THEN** un message d'erreur explicite est affiché et la réplication reste inchangée

### Requirement: Désactivation par ligne dans le widget global

Le widget global dans `Dashboard > Overview` SHALL permettre d'activer et de désactiver chaque réplication depuis sa ligne, avec le même effet que l'interrupteur de l'entrée et que la carte de configuration. Aucun autre réglage d'une réplication SHALL être modifiable depuis le widget global.

#### Scenario: Bascule depuis le widget global

- **GIVEN** plusieurs réplications listées dans le widget global
- **WHEN** l'utilisateur bascule l'activation d'une ligne
- **THEN** seule cette réplication change d'état et les autres restent inchangées

#### Scenario: Échec d'une bascule

- **GIVEN** une bascule d'activation demandée depuis le widget global
- **WHEN** l'écriture échoue
- **THEN** un message d'erreur explicite est présenté et la ligne revient à l'état réel de la réplication

#### Scenario: Aucun autre réglage modifiable

- **WHEN** le widget global est affiché
- **THEN** aucun climat cible, aucun climat source et aucun paramètre de réplication n'y est modifiable

### Requirement: Restriction aux administrateurs

Les surfaces d'action et les échanges qu'elles utilisent avec Home Assistant SHALL être réservés aux comptes administrateurs. Un compte non administrateur SHALL pouvoir consulter les surfaces de lecture seule mais SHALL se voir refuser toute écriture, avec un message explicite.

#### Scenario: Compte non administrateur

- **GIVEN** un utilisateur non administrateur ouvre le panneau
- **WHEN** il tente de changer un réglage depuis la carte ou de basculer une ligne du widget global
- **THEN** l'écriture est refusée avec un message explicite et la réplication reste inchangée

#### Scenario: Lecture autorisée sans écriture

- **GIVEN** un utilisateur non administrateur
- **WHEN** il ouvre l'onglet d'un thermostat ciblé
- **THEN** le widget de consultation est affiché et les contrôles d'écriture sont absents ou inactifs

### Requirement: Cohérence de l'apparence avec le dashboard

La carte de configuration SHALL dessiner sa propre surface avec le fond, la bordure et les coins arrondis du dashboard, et SHALL appliquer ce cadre à tous ses états, y compris chargement, vide, erreur et succès. Le widget de consultation et le widget global SHALL ne dessiner aucun cadre propre.

#### Scenario: Cadre de la carte de configuration

- **WHEN** la carte de configuration est affichée
- **THEN** elle présente le fond, la bordure et les coins arrondis du dashboard et ses actions sont alignées à droite

#### Scenario: Cadre absent pour les surfaces de consultation

- **WHEN** le widget de consultation ou le widget global sont affichés
- **THEN** aucun cadre propre n'est dessiné par l'intégration et aucun cadre n'est imbriqué dans un autre

#### Scenario: État d'erreur cadré

- **GIVEN** la carte de configuration ne parvient pas à lire les réglages
- **WHEN** elle est affichée
- **THEN** l'état d'erreur apparaît dans le même cadre que le contenu, avec un moyen de réessayer
