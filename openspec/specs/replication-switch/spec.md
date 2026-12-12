# replication-switch Specification

## Purpose

Fournit, pour chaque entrée de configuration, un interrupteur unique qui active ou suspend la réplication à chaud et qui force une resynchronisation complète du climate Versatile Thermostat cible à sa réactivation.

## Requirements

### Requirement: Un interrupteur par entrée

Le système SHALL créer un seul interrupteur par entrée de configuration, rattaché à cette entrée par un identifiant unique égal à `entry_id` de l'entrée, nommé d'après le titre de l'entrée suivi du suffixe `replication`, et doté de l'icône `mdi:content-copy`.

#### Scenario: Interrupteur créé au chargement de l'entrée

- **GIVEN** une entrée intitulée `Physical -> VTherm`
- **WHEN** l'entrée est chargée
- **THEN** un interrupteur `switch.physical_vtherm_replication` existe avec l'icône `mdi:content-copy` et un identifiant unique égal à l'`entry_id`

#### Scenario: Interrupteur retiré au déchargement

- **WHEN** l'entrée est déchargée
- **THEN** l'interrupteur de cette entrée n'est plus actif dans la plateforme

### Requirement: Réplication active par défaut

L'interrupteur SHALL être allumé à la création de l'entrée de configuration, et la réplication SHALL être active tant qu'il reste allumé.

#### Scenario: Nouvelle entrée

- **WHEN** une entrée de configuration est créée puis chargée
- **THEN** l'interrupteur est à l'état `on` et les changements du thermostat physique sont transmis au VTherm cible

### Requirement: Suspension immédiate

L'extinction de l'interrupteur SHALL désactiver la réplication immédiatement, sans décharger l'entrée de configuration.

#### Scenario: Extinction puis changement du thermostat physique

- **GIVEN** la réplication est active
- **WHEN** l'interrupteur est éteint puis le thermostat physique change de mode, de préréglage et de consigne
- **THEN** aucune action n'est appelée sur le VTherm cible

### Requirement: Réactivation et resynchronisation

L'allumage de l'interrupteur SHALL activer la réplication et déclencher immédiatement une resynchronisation complète du VTherm cible avec l'état courant du thermostat physique.

#### Scenario: Extinction puis rallumage

- **GIVEN** l'interrupteur a été éteint après une réplication active
- **WHEN** l'interrupteur est rallumé
- **THEN** le mode HVAC, le préréglage (si supporté) et la consigne courants du thermostat physique sont appliqués au VTherm cible

#### Scenario: Appel d'allumage sur interrupteur déjà allumé

- **GIVEN** l'interrupteur est déjà à l'état `on`
- **WHEN** la commande d'allumage est invoquée sur l'interrupteur
- **THEN** une resynchronisation complète du VTherm cible est déclenchée

### Requirement: Restauration de l'état de l'interrupteur

L'interrupteur SHALL restaurer son dernier état connu au redémarrage de Home Assistant, de sorte qu'une réplication laissée suspendue le reste. Seul un dernier état `on` SHALL réactiver la réplication ; tout autre dernier état connu (`off`, `unknown`, `unavailable`) SHALL laisser la réplication inactive. La restauration SHALL définir l'état logique de la réplication sans déclencher de resynchronisation.

#### Scenario: Redémarrage avec réplication suspendue

- **GIVEN** l'interrupteur était à l'état `off` avant l'arrêt de Home Assistant
- **WHEN** Home Assistant redémarre et charge l'entrée
- **THEN** l'interrupteur est à l'état `off` et la réplication reste inactive

#### Scenario: Redémarrage avec dernier état indisponible ou inconnu

- **GIVEN** le dernier état enregistré de l'interrupteur était `unavailable` ou `unknown`
- **WHEN** Home Assistant redémarre et charge l'entrée
- **THEN** l'interrupteur est à l'état `off` et la réplication reste inactive sans resynchronisation

#### Scenario: Redémarrage avec réplication active

- **GIVEN** l'interrupteur était à l'état `on` avant l'arrêt de Home Assistant
- **WHEN** Home Assistant redémarre et charge l'entrée
- **THEN** l'interrupteur est à l'état `on` et la réplication est active sans déclencher de resynchronisation

### Requirement: Commandes synchrones refusées

L'entité interrupteur SHALL refuser les commandes synchrones `turn_on` et `turn_off` en levant une erreur explicite, l'intégration exigeant des opérations asynchrones.

#### Scenario: Appel synchrone

- **WHEN** un appelant invoque `turn_on` ou `turn_off` de façon synchrone
- **THEN** une erreur est levée et l'état de la réplication reste inchangé
