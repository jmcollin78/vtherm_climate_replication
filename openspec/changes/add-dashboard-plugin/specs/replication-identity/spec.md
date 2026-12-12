# Spec Delta

## Purpose

Décrit la surface d'identification que chaque réplication expose dans Home Assistant, afin qu'une interface puisse retrouver les réplications qui visent un thermostat donné et énumérer l'ensemble des réplications sans connaître aucun identifiant à l'avance.

## ADDED Requirements

### Requirement: Un appareil propre par entrée de réplication

Chaque entrée de configuration SHALL exposer un appareil qui lui est propre, identifié par le domaine de l'intégration et l'identifiant de l'entrée, et auquel sont rattachées les entités de cette entrée. Cet appareil SHALL être distinct de l'appareil du thermostat Versatile Thermostat cible.

#### Scenario: Appareil créé avec l'entrée

- **WHEN** une entrée de réplication est chargée
- **THEN** un appareil identifié par le domaine de l'intégration et l'identifiant de l'entrée existe et porte les entités de cette entrée

#### Scenario: Appareil distinct du thermostat cible

- **GIVEN** une entrée répliquant `climate.physical` vers `climate.vtherm`
- **WHEN** les appareils sont inspectés
- **THEN** l'appareil de la réplication est distinct de l'appareil de `climate.vtherm`

#### Scenario: Plusieurs entrées

- **WHEN** plusieurs entrées de réplication sont chargées
- **THEN** chacune dispose de son propre appareil et aucun appareil n'est partagé entre deux entrées

### Requirement: Entité d'état de la réplication

Chaque entrée SHALL exposer exactement une entité d'état de réplication, rattachée à son appareil, dont les attributs publient le climat physique et le climat cible de l'entrée. Cette entité SHALL être identifiable par une clé de traduction stable, indépendante du nom affiché et de la langue de l'utilisateur.

#### Scenario: Attributs publiés

- **GIVEN** une entrée portant `climate.physical` et `climate.vtherm`
- **WHEN** l'entité d'état de cette entrée est lue
- **THEN** ses attributs exposent `climate.physical` comme climat physique et `climate.vtherm` comme climat cible

#### Scenario: Identification stable

- **WHEN** l'entité d'état d'une entrée est recherchée sur son appareil
- **THEN** elle est retrouvée par sa clé de traduction, quel que soit le nom affiché et la langue de l'utilisateur

#### Scenario: Une seule entité d'état par entrée

- **WHEN** une entrée est chargée
- **THEN** son appareil porte une seule entité d'état de réplication

### Requirement: Entité d'état retirée au déchargement

L'entité d'état et son appareil SHALL disparaître avec l'entrée lorsque celle-ci est déchargée ou supprimée, sans laisser ni entité orpheline ni appareil résiduel.

#### Scenario: Entrée supprimée

- **GIVEN** une entrée de réplication chargée
- **WHEN** l'entrée est supprimée
- **THEN** son entité d'état et son appareil ne sont plus présents

#### Scenario: Entrée rechargée

- **GIVEN** une entrée de réplication chargée
- **WHEN** l'entrée est rechargée
- **THEN** elle retrouve son appareil et son entité d'état sans doublon
