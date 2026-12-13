# Spec Delta

## Purpose

Décrit les surfaces de consultation que l'intégration ajoute au panneau Versatile Thermostat : un widget dans l'onglet du thermostat cible et un widget global dans `Dashboard > Overview` présentant toutes les réplications. Ces surfaces sont en lecture seule ; elles n'écrivent aucune configuration.

## ADDED Requirements

### Requirement: Widget dans l'onglet du thermostat cible

L'intégration SHALL ajouter un widget de consultation dans l'onglet de configuration de chaque thermostat Versatile Thermostat qui est la cible d'au moins une réplication. Le widget SHALL présenter, pour chaque réplication qui cible ce thermostat, la paire climat physique vers climat cible, le mode et le préréglage des deux climates, la consigne de température, la température courante et l'état d'activation de la réplication.

#### Scenario: Thermostat ciblé par une réplication

- **GIVEN** `climate.vtherm` est la cible d'une réplication depuis `climate.physical`
- **WHEN** le widget de consultation est rendu dans l'onglet de `climate.vtherm`
- **THEN** il affiche `climate.physical` comme source, `climate.vtherm` comme cible, le mode et le préréglage des deux climates, la consigne de température, la température courante et l'état d'activation

#### Scenario: Thermostat sans réplication

- **GIVEN** `climate.autre` n'est la cible d'aucune réplication
- **WHEN** l'onglet de `climate.autre` est ouvert
- **THEN** le widget n'apparaît pas et aucun emplacement vide n'est dessiné

#### Scenario: Plusieurs réplications vers la même cible

- **GIVEN** deux réplications distinctes ciblent `climate.vtherm`
- **WHEN** le widget est rendu dans l'onglet de `climate.vtherm`
- **THEN** il présente les deux réplications

### Requirement: Widget global des réplications dans Overview

L'intégration SHALL ajouter un widget global dans `Dashboard > Overview` présentant toutes les réplications dans un tableau. Chaque ligne SHALL présenter le thermostat source, le thermostat cible, la consigne de température et la température courante de la cible, le mode du thermostat source et le mode du thermostat cible. Le tableau SHALL ne pas afficher les colonnes de préréglage source ni de préréglage cible.

#### Scenario: Plusieurs réplications

- **GIVEN** plusieurs réplications sont configurées vers des thermostats différents
- **WHEN** le widget global dans `Dashboard > Overview` est rendu
- **THEN** chaque réplication apparaît sur une ligne avec ses deux thermostats, la consigne et la température de la cible, et ses deux modes, sans colonne de préréglage

#### Scenario: Aucune réplication

- **GIVEN** aucune réplication n'est configurée
- **WHEN** le widget global est rendu
- **THEN** un état vide explicite est affiché et le tableau n'est pas dessiné

#### Scenario: Énumération incomplète

- **GIVEN** le panneau ne met pas à disposition les informations permettant d'énumérer les réplications
- **WHEN** le widget global est rendu
- **THEN** un état explicite est affiché et aucun tableau partiel n'est présenté

### Requirement: États et valeur manquante explicites

Chaque surface de consultation SHALL distinguer une donnée absente d'une valeur nulle, de `false` et d'une entité indisponible ou inconnue. Une donnée indisponible ou inconnue SHALL être présentée comme non disponible et jamais comme zéro ni comme une valeur par défaut.

#### Scenario: Climat indisponible

- **GIVEN** le climat physique d'une réplication est `unavailable`
- **WHEN** le widget est rendu
- **THEN** les valeurs issues de ce climat sont présentées comme non disponibles

#### Scenario: Attribut absent

- **GIVEN** le thermostat cible ne publie pas de préréglage courant
- **WHEN** le widget est rendu
- **THEN** la valeur de préréglage est présentée comme non disponible et non comme une valeur vide assimilable à un préréglage

### Requirement: Données de régulation non recalculées

Les surfaces de consultation SHALL présenter les valeurs publiées par les entités et SHALL ne recalculer aucune régulation ni aucune température. Toute valeur affichée SHALL provenir d'un état ou d'un attribut existant.

#### Scenario: Consigne affichée

- **WHEN** une consigne de température est affichée
- **THEN** elle correspond à la valeur publiée par l'entité cible, sans transformation

### Requirement: Ergonomie et traduction

Les surfaces de consultation SHALL rester lisibles sur un écran étroit, SHALL traduire leurs libellés, unités et états en français et en anglais, et SHALL suivre le changement de langue de l'utilisateur sans rechargement de la page.

#### Scenario: Changement de langue

- **WHEN** l'utilisateur change la langue de l'interface
- **THEN** les libellés des surfaces de consultation sont affichés dans la nouvelle langue

#### Scenario: Écran étroit

- **WHEN** le widget global est affiché sur un écran étroit
- **THEN** le contenu reste lisible et accessible sans débordement horizontal de la page

#### Scenario: État de chargement et erreur

- **WHEN** les données nécessaires à une surface ne sont pas encore disponibles ou que leur lecture échoue
- **THEN** un état de chargement ou d'erreur explicite est affiché, dans le même cadre que le contenu
