import { WeightGroup } from './weightGroups';

type Translate = (key: string, options?: Record<string, unknown>) => string;

/** "Características", "Sub · Confiabilidade", "Medidas · Status de Teste" */
export function groupTitle(group: WeightGroup, t: Translate): string {
  switch (group.level) {
    case 'characteristics':
      return t('groupCharacteristics', { ns: 'plan_release' });
    case 'subcharacteristics':
      return t('groupSub', { ns: 'plan_release', name: t(`characteristics.${group.characteristicKey}`) });
    default:
      return t('groupMeasures', { ns: 'plan_release', name: t(`subCharacteristics.${group.subcharacteristicKey}`) });
  }
}

/** Nome da entidade pelo nível do grupo. */
export function entityName(group: WeightGroup, key: string, t: Translate): string {
  switch (group.level) {
    case 'characteristics':
      return t(`characteristics.${key}`);
    case 'subcharacteristics':
      return t(`subCharacteristics.${key}`);
    default:
      return t(`measures.${key}`);
  }
}

/** Título e orientação da mensagem de soma diferente de 100 (protótipo 03qE). */
export function sumErrorMessage(group: WeightGroup, sum: number, t: Translate): { title: string; body: string } {
  let title: string;
  switch (group.level) {
    case 'characteristics':
      title = t('sumErrorCharacteristics', { ns: 'plan_release', sum });
      break;
    case 'subcharacteristics':
      title = t('sumErrorSubcharacteristics', { ns: 'plan_release', sum, name: t(`characteristics.${group.characteristicKey}`) });
      break;
    default:
      title = t('sumErrorMeasures', { ns: 'plan_release', sum, name: t(`subCharacteristics.${group.subcharacteristicKey}`) });
  }

  const diff = Math.abs(sum - 100);
  const body = sum > 100 ? t('sumErrorOver', { ns: 'plan_release', diff }) : t('sumErrorUnder', { ns: 'plan_release', diff });
  return { title, body };
}
