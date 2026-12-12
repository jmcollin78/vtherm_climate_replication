# climate-replication Specification

## Purpose

Décrit comment une entrée de configuration relie un thermostat physique à un climate Versatile Thermostat et lui transmet les évolutions de mode HVAC, de préréglage et de consigne de température observées sur le thermostat physique.

## Requirements

### Requirement: Traitement des événements d'état du thermostat physique

Lorsqu'un événement de changement d'état du thermostat physique est reçu avec un état précédent et un nouvel état connus, le système SHALL évaluer et transmettre les évolutions dans l'ordre suivant : mode HVAC, puis préréglage, puis consigne de température. Les événements sans état précédent ou sans nouvel état SHALL être ignorés.

#### Scenario: Premier état ou suppression du thermostat physique

- **WHEN** un événement de changement d'état est reçu sans état précédent ou sans nouvel état
- **THEN** aucune action n'est appelée sur le VTherm cible

#### Scenario: Ordre de transmission sur changement multiple

- **GIVEN** une réplication active entre `climate.physique` et `climate.vtherm` qui supporte `PRESET_MODE`
- **WHEN** `climate.physique` change simultanément de mode HVAC et de préréglage
- **THEN** `climate.set_hvac_mode` est appelée avant `climate.set_preset_mode`

### Requirement: Transmission du mode HVAC

Le système SHALL transmettre au climate Versatile Thermostat cible toute évolution du mode HVAC du thermostat physique. Le mode retenu est l'attribut `hvac_mode` lorsqu'il est présent, sinon l'état de l'entité physique. La transmission s'effectue par l'action `climate.set_hvac_mode` avec le nouveau mode.

#### Scenario: Changement de mode chauffage vers froid

- **GIVEN** une réplication active entre `climate.physique` et `climate.vtherm`
- **WHEN** `climate.physique` passe du mode `heat` au mode `cool`
- **THEN** l'action `climate.set_hvac_mode` est appelée sur `climate.vtherm` avec `hvac_mode: cool`

#### Scenario: Mode HVAC inchangé

- **WHEN** le mode HVAC du thermostat physique est identique à l'état précédent
- **THEN** aucune action de mode n'est appelée sur le VTherm

#### Scenario: Mode HVAC absent

- **WHEN** la nouvelle valeur du mode HVAC est nulle
- **THEN** aucune action de mode n'est appelée sur le VTherm

### Requirement: Transmission du préréglage

Le système SHALL transmettre au VTherm cible les changements de préréglage du thermostat physique uniquement lorsque le VTherm cible déclare la fonctionnalité `PRESET_MODE`. La transmission s'effectue par l'action `climate.set_preset_mode`, avec le préréglage du thermostat physique ou `none` lorsque celui-ci n'expose aucun préréglage.

#### Scenario: Préréglage supporté par le VTherm

- **GIVEN** un VTherm cible qui supporte `PRESET_MODE`
- **WHEN** le préréglage du thermostat physique passe de `eco` à `boost`
- **THEN** l'action `climate.set_preset_mode` est appelée sur le VTherm cible avec `preset_mode: boost`

#### Scenario: Préréglage non supporté par le VTherm

- **GIVEN** un VTherm cible qui ne déclare pas `PRESET_MODE`
- **WHEN** le préréglage du thermostat physique change
- **THEN** aucune action `climate.set_preset_mode` n'est appelée sur le VTherm cible

#### Scenario: Thermostat physique sans préréglage

- **GIVEN** un VTherm cible qui supporte `PRESET_MODE`
- **WHEN** le thermostat physique expose un préréglage vide alors qu'il en avait un auparavant
- **THEN** l'action `climate.set_preset_mode` est appelée avec `preset_mode: none`

### Requirement: Transmission de la consigne de température

Le système SHALL transmettre au VTherm cible toute évolution de la consigne `temperature` du thermostat physique, par l'action `climate.set_temperature`. Lorsqu'un changement de préréglage est appliqué au VTherm cible, la consigne exposée à ce moment SHALL être mémorisée jusqu'au prochain changement de consigne ou de préréglage, afin d'ignorer une seule fois la consigne identique induite par ce préréglage.

#### Scenario: Consigne modifiée manuellement

- **GIVEN** une réplication active et le préréglage inchangé
- **WHEN** la consigne du thermostat physique passe de 21.5 °C à 22.0 °C
- **THEN** l'action `climate.set_temperature` est appelée sur le VTherm cible avec `temperature: 22.0`

#### Scenario: Consigne induite par un changement de préréglage

- **GIVEN** le préréglage passe de `eco` à `boost` et la consigne passe de 19.0 °C à 21.5 °C dans le même événement
- **WHEN** la réplication traite cet événement
- **THEN** seule l'action `climate.set_preset_mode` est appelée, sans `climate.set_temperature` pour 21.5 °C

#### Scenario: Consigne suivante non liée au préréglage

- **GIVEN** une consigne de 21.5 °C déjà ignorée après un changement de préréglage
- **WHEN** la consigne du thermostat physique passe à 22.0 °C
- **THEN** l'action `climate.set_temperature` est appelée avec `temperature: 22.0`

#### Scenario: Consigne accompagnant un préréglage non supporté

- **GIVEN** un VTherm cible qui ne déclare pas `PRESET_MODE`
- **WHEN** le préréglage et la consigne du thermostat physique changent dans le même événement
- **THEN** la consigne est transmise par `climate.set_temperature`, aucune consigne n'étant alors absorbée par le préréglage

#### Scenario: Consigne absente

- **WHEN** la nouvelle valeur de consigne est nulle
- **THEN** aucune action `climate.set_temperature` n'est appelée

### Requirement: Association au VTherm cible

Le système SHALL associer la réplication au climate cible désigné par son `entity_id`, et SHALL retenter cette association à chaque événement du thermostat physique et à chaque resynchronisation tant que l'entité cible n'est pas disponible dans le domaine `climate`.

#### Scenario: Entité cible disponible au démarrage

- **GIVEN** `climate.vtherm` existe dans le domaine `climate`
- **WHEN** l'entrée de configuration est chargée puis que le thermostat physique change d'état
- **THEN** les évolutions sont transmises à `climate.vtherm`

#### Scenario: Entité cible indisponible puis disponible

- **GIVEN** `climate.vtherm` n'existe pas encore au chargement de l'entrée
- **WHEN** le thermostat physique change d'état alors que `climate.vtherm` est absente
- **THEN** aucune action n'est appelée et l'association réussit lors d'un changement d'état ultérieur une fois `climate.vtherm` disponible

### Requirement: Réplication suspendue

Lorsque la réplication est désactivée pour l'entrée de configuration, le système SHALL ignorer les changements du thermostat physique sans appeler aucune action sur le VTherm cible.

#### Scenario: Événement reçu réplication désactivée

- **GIVEN** la réplication de l'entrée est désactivée
- **WHEN** le thermostat physique change de mode, de préréglage et de consigne
- **THEN** aucune action n'est appelée sur le VTherm cible

### Requirement: Resynchronisation complète

Sur demande, le système SHALL appliquer le mode HVAC, puis le préréglage (si le VTherm cible déclare `PRESET_MODE`), puis la consigne courants du thermostat physique au VTherm cible, sans comparer avec un état précédent et sans absorber la consigne après le préréglage. Les valeurs absentes (`None`) SHALL être ignorées, et la resynchronisation SHALL ne rien faire si l'état du thermostat physique est indisponible ou si l'association au VTherm cible échoue.

#### Scenario: Resynchronisation d'un état complet

- **GIVEN** le thermostat physique est en `heat`, préréglage `eco`, consigne 19.0 °C et le VTherm cible supporte `PRESET_MODE`
- **WHEN** une resynchronisation complète est demandée
- **THEN** `climate.set_hvac_mode`, `climate.set_preset_mode` puis `climate.set_temperature` sont appelées dans cet ordre avec ces valeurs

#### Scenario: Resynchronisation sans support de préréglage

- **GIVEN** le thermostat physique est en `heat`, préréglage `eco`, consigne 19.0 °C et le VTherm cible ne déclare pas `PRESET_MODE`
- **WHEN** une resynchronisation complète est demandée
- **THEN** `climate.set_hvac_mode` puis `climate.set_temperature` sont appelées, sans `climate.set_preset_mode`

#### Scenario: Resynchronisation sans état physique

- **GIVEN** le thermostat physique n'a aucun état connu
- **WHEN** une resynchronisation complète est demandée
- **THEN** aucune action n'est appelée
