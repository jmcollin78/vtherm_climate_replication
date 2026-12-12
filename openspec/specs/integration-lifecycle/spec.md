# integration-lifecycle Specification

## Purpose

Décrit comment l'intégration se charge et se décharge à partir d'une entrée de configuration, l'isolation entre entrées, la plateforme qu'elle expose et les contraintes de compatibilité qu'elle déclare envers Home Assistant et Versatile Thermostat.

## Requirements

### Requirement: Configuration exclusivement par l'interface

L'intégration SHALL refuser toute configuration YAML et SHALL s'initialiser uniquement à partir d'entrées de configuration créées par l'interface utilisateur.

#### Scenario: Bloc YAML dans configuration.yaml

- **WHEN** un bloc `vtherm_climate_replication:` est présent dans `configuration.yaml`
- **THEN** Home Assistant signale que l'intégration ne se configure que par l'interface et ne crée aucune entrée depuis ce bloc

### Requirement: Plateforme unique et isolation par entrée

Au chargement d'une entrée, le système SHALL exposer uniquement la plateforme `switch` et maintenir un état d'activation et une réplication indépendants par entrée de configuration.

#### Scenario: Entrée chargée avec réplication active par défaut

- **GIVEN** une entrée portant `climate.physical` et `climate.vtherm`
- **WHEN** l'entrée est chargée
- **THEN** la réplication est active par défaut pour cette entrée et son interrupteur est créé sur la plateforme `switch`

#### Scenario: Entrées indépendantes

- **WHEN** plusieurs entrées sont chargées et que l'une est suspendue ou déchargée
- **THEN** les autres entrées continuent de répliquer indépendamment leurs propres entités climate

### Requirement: Nettoyage au déchargement

Le déchargement d'une entrée SHALL décharger sa plateforme `switch` et cesser immédiatement toute réplication pour cette entrée. Si le déchargement de la plateforme échoue, l'entrée SHALL rester considérée comme active sans perte de son état.

#### Scenario: Déchargement réussi

- **GIVEN** une entrée chargée qui suit `climate.physical` vers `climate.vtherm`
- **WHEN** l'entrée est déchargée puis que `climate.physical` change d'état
- **THEN** aucune action n'est appelée sur `climate.vtherm`

#### Scenario: Échec du déchargement de plateforme

- **GIVEN** une entrée chargée dont le déchargement de plateforme échoue
- **WHEN** le déchargement est demandé
- **THEN** le déchargement échoue et l'état de l'entrée reste intact

### Requirement: Compatibilité déclarée

L'intégration SHALL déclarer dans son manifeste son domaine `vtherm_climate_replication`, une version explicite, la dépendance `vtherm_api` et l'usage d'un flux de configuration, et SHALL déclarer la version minimale de Home Assistant ciblée dans les métadonnées HACS et de développement, avec une version cohérente entre le manifeste et le paquet Python.

#### Scenario: Manifeste cohérent

- **WHEN** le manifeste est lu
- **THEN** `domain` vaut `vtherm_climate_replication`, `version` est renseignée, `config_flow` vaut `true` et `vtherm_api` figure dans `requirements`

#### Scenario: Version minimale de Home Assistant déclarée

- **WHEN** les métadonnées HACS sont lues
- **THEN** la version minimale de Home Assistant est renseignée

#### Scenario: Version d'intégration cohérente

- **WHEN** la version du manifeste est comparée à celle du paquet Python
- **THEN** les deux valeurs coïncident
