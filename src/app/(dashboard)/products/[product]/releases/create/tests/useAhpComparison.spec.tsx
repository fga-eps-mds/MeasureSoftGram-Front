import { useState } from 'react';
import { act, renderHook } from '@testing-library/react';
import { PreConfigData } from '@customTypes/preConfig';
import { AHPCalculateResponse } from '@customTypes/ahp';
import { ahpService } from '@services/ahp';
import { useAhpComparison } from '../hooks/useAhpComparison';

jest.mock('@services/ahp');

const initialConfig = (): PreConfigData => ({
  characteristics: [
    { key: 'reliability', weight: 50, active: true, goal: 50, subcharacteristics: [] },
    { key: 'maintainability', weight: 50, active: true, goal: 50, subcharacteristics: [] },
  ],
});

const preview: AHPCalculateResponse = {
  priorities: { reliability: 0.75, maintainability: 0.25 },
  weights: { reliability: 75, maintainability: 25 },
  consistency_ratio: null, consistent: true, cr_threshold: 0.1, conflict: null,
};

function setup() {
  let resolve!: (response: { data: AHPCalculateResponse }) => void;
  (ahpService.calculateGroup as jest.Mock).mockReturnValue(new Promise(done => { resolve = done; }));
  const hook = renderHook(() => {
    const [configPageData, setConfigPageData] = useState<PreConfigData | undefined>(initialConfig);
    const ahp = useAhpComparison({ organizationId: '1', productId: '2', configPageData, setConfigPageData, enabled: false });
    return { ahp, configPageData };
  });
  const answer = () => act(() => hook.result.current.ahp.setPairChoice(
    hook.result.current.ahp.groups[0], 'reliability', 'maintainability', { choice: 'a', intensity: 'moderadamente' }
  ));
  return { ...hook, answer, resolve: () => act(async () => { resolve({ data: preview }); }) };
}

it('ignora uma prévia antiga se a pessoa deixou uma resposta incompleta enquanto aguardava', async () => {
  const hook = setup();
  hook.answer();
  act(() => hook.result.current.ahp.setPairChoice(
    hook.result.current.ahp.groups[0], 'reliability', 'maintainability', { choice: 'b' }
  ));
  await hook.resolve();
  expect(hook.result.current.configPageData?.characteristics.map(c => c.weight)).toEqual([50, 50]);
  expect(hook.result.current.ahp.comparisons.characteristics.preview).toBeUndefined();
});

it('trocar o método ou ponto de partida descarta prévias em trânsito', async () => {
  const hook = setup();
  hook.answer();
  act(() => hook.result.current.ahp.reset());
  await hook.resolve();
  expect(hook.result.current.configPageData?.characteristics.map(c => c.weight)).toEqual([50, 50]);
  expect(hook.result.current.ahp.comparisons).toEqual({});
});

it('ao trocar de método, não reutiliza comparações concluídas com pesos que foram editados', async () => {
  const hook = setup();
  hook.answer();
  await hook.resolve();
  expect(hook.result.current.ahp.statusOf(hook.result.current.ahp.groups[0])).toBe('done');
  act(() => hook.result.current.ahp.reset());
  expect(hook.result.current.ahp.statusOf(hook.result.current.ahp.groups[0])).toBe('pending');
  expect(hook.result.current.ahp.comparisonsPayload()).toEqual([]);
});
