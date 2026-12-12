# Spec Delta

## MODIFIED Requirements

### Requirement: Un interrupteur par entrée

Le système SHALL créer un seul interrupteur par entrée de configuration, rattaché à cette entrée par un identifiant unique égal à `entry_id` de l'entrée, nommé d'après le titre de l'entrée suivi du suffixe `replication`, et doté de l'icône `mdi:content-copy`. L'interrupteur SHALL être rattaché à un appareil propre à l'entrée, distinct de l'appareil du thermostat Versatile Thermostat cible, afin que la réplication soit découvrable indépendamment de tout thermostat connu du panneau de bord.

#### Scenario: Interrupteur créé au chargement de l'entrée

- **GIVEN** une entrée intitulée `Physical -> VTherm`
- **WHEN** l'entrée est chargée
- **THEN** un interrupteur `switch.physical_vtherm_replication` existe avec l'icône `mdi:content-copy` et un identifiant unique égal à l'`entry_id`

#### Scenario: Interrupteur retiré au déchargement

- **WHEN** l'entrée est déchargée
- **THEN** l'interrupteur de cette entrée n'est plus actif dans la plateforme

#### Scenario: Appareil propre à l'entrée

- **GIVEN** une entrée de réplication chargée
- **WHEN** le registre des appareils est consulté
- **THEN** un appareil identifié par le domaine de l'intégration et l'`entry_id` de l'entrée existe et porte l'interrupteur de cette entrée

#### Scenario: Appareil distinct de celui du thermostat cible

- **GIVEN** une entrée de réplication vers `climate.vtherm`
- **WHEN** le registre des appareils est consulté
- **THEN** l'appareil de la réplication est distinct de l'appareil du thermostat Versatile Thermostat cible et l'appareil de la cible n'héberge aucune entité de l'intégration

#### Scenario: Nom de l'interrupteur après changement de cible

- **GIVEN** une entrée dont le titre mentionne la cible précédente
- **WHEN** le climate cible de l'entrée change
- **THEN** le titre de l'entrée et le nom de l'interrupteur reflètent la nouvelle cible et l'identifiant unique reste inchangé

### Requirement: Réactivation et resynchronisation

L'allumage de l'interrupteur SHALL activer la réplication et déclencher immédiatement une resynchronisation complète du VTherm cible avec l'état courant du thermostat physique. Une réactivation SHALL répliquer vers le climate cible courant de l'entrée, y compris après un changement de cible.

#### Scenario: Extinction puis rallumage

- **GIVEN** l'interrupteur a été éteint après une réplication active
- **WHEN** l'interrupteur est rallumé
- **THEN** le mode HVAC, le préréglage (si supporté) et la consigne courants du thermostat physique sont appliqués au VTherm cible

#### Scenario: Appel d'allumage sur interrupteur déjà allumé

- **GIVEN** l'interrupteur est déjà à l'état `on`
- **WHEN** la commande d'allumage est invoquée sur l'interrupteur
- **THEN** une resynchronisation complète du VTherm cible est déclenchée

#### Scenario: Réactivation après changement de cible

- **GIVEN** le climate cible de l'entrée a changé et la réplication est suspendue
- **WHEN** l'interrupteur est rallumé
- **THEN** la resynchronisation s'applique au nouveau climate cible et plus à la cible précédente
