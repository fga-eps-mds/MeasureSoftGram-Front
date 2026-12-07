# MeasureSoftGram Frontend

[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=fga-eps-mds_2026.2-MeasureSoftGram-Front&metric=bugs)](https://sonarcloud.io/summary/new_code?id=fga-eps-mds_2026.2-MeasureSoftGram-Front)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=fga-eps-mds_2026.2-MeasureSoftGram-Front&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=fga-eps-mds_2026.2-MeasureSoftGram-Front)
[![Duplicated Lines (%)](https://sonarcloud.io/api/project_badges/measure?project=fga-eps-mds_2026.2-MeasureSoftGram-Front&metric=duplicated_lines_density)](https://sonarcloud.io/summary/new_code?id=fga-eps-mds_2026.2-MeasureSoftGram-Front)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=fga-eps-mds_2026.2-MeasureSoftGram-Front&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=fga-eps-mds_2026.2-MeasureSoftGram-Front)
[![codecov](https://codecov.io/gh/fga-eps-mds/2026.2-MeasureSoftGram-Front/branch/develop/graph/badge.svg)](https://codecov.io/gh/fga-eps-mds/2026.2-MeasureSoftGram-Front)

Módulo responsável pelo Frontend da aplicação MeasureSoftGram.

## Sobre o repositório

O principal objetivo do `MeasureSoftGram-Front` é fornecer a interface web do MeasureSoftGram, permitindo que os usuários visualizem e interajam com os dados e resultados de qualidade de software processados pela plataforma. O projeto é desenvolvido majoritariamente em TypeScript, utilizando Next.js no frontend.

Suas responsabilidades incluem:

Visualização de Métricas: Apresentar de forma organizada indicadores e resultados relacionados à qualidade dos projetos analisados.
Interação com a Plataforma: Disponibilizar telas e componentes para navegação, configuração e consulta das informações do MeasureSoftGram.
Integração com os Serviços: Consumir os dados disponibilizados pelos demais componentes da arquitetura do MeasureSoftGram e apresentá-los ao usuário.

A documentação completa, instruções de instalação e o guia oficial deste projeto estão centralizados no nosso repositório de documentação.

## Documentação

- [Manual de instalação e uso (2026.2)](https://fga-eps-mds.github.io/2026.2-MeasureSoftGram-DOC/docs/produto/manual-instalacao/)
  - Acesso ao ambiente web de homologação (cadastro, login via GitHub e GitLab, organização, produto e repositório)
  - Instalação e uso da CLI, GitHub Action, GitLab CI/CD e estado atual do Plugin VS Code

- [Documentação do Frontend](https://fga-eps-mds.github.io/MeasureSoftGram-Docs/docs/componente-front/)
  - Arquitetura e funcionamento do componente
  - Configuração e execução
  - Informações técnicas específicas

- [Documentação oficial do MeasureSoftGram](https://fga-eps-mds.github.io/MeasureSoftGram-Docs/)
  - Visão geral do produto
  - Arquitetura geral
  - Documentação dos componentes

## Contribuição

Consulte o [Guia de Contribuição](https://fga-eps-mds.github.io/MeasureSoftGram-Docs/docs/como-contribuir/) antes de realizar alterações no projeto.

## Código de Conduta

Este projeto segue o [Código de Conduta](https://fga-eps-mds.github.io/MeasureSoftGram-Docs/docs/codigo-de-conduta/).
Módulo responsável pelo Frontend da aplicação MeasureSoftGram.

## Sobre o repositório

O principal objetivo do `MeasureSoftGram-Front` é fornecer a interface web do MeasureSoftGram, permitindo que os usuários visualizem e interajam com os dados e resultados de qualidade de software processados pela plataforma. O projeto é desenvolvido majoritariamente em TypeScript, utilizando Next.js no frontend.

Suas responsabilidades incluem:

Visualização de Métricas: Apresentar de forma organizada indicadores e resultados relacionados à qualidade dos projetos analisados.
Interação com a Plataforma: Disponibilizar telas e componentes para navegação, configuração e consulta das informações do MeasureSoftGram.
Integração com os Serviços: Consumir os dados disponibilizados pelos demais componentes da arquitetura do MeasureSoftGram e apresentá-los ao usuário.

A documentação completa, instruções de instalação e o guia oficial deste projeto estão centralizados no nosso repositório de documentação.

## Documentação

- [Documentação do Frontend](https://fga-eps-mds.github.io/MeasureSoftGram-Docs/docs/componente-front/)
  - Arquitetura e funcionamento do componente
  - Configuração e execução
  - Informações técnicas específicas

- [Documentação oficial do MeasureSoftGram](https://fga-eps-mds.github.io/MeasureSoftGram-Docs/)
  - Visão geral do produto
  - Arquitetura geral
  - Documentação dos componentes

## Contribuição

Consulte o [Guia de Contribuição](https://fga-eps-mds.github.io/MeasureSoftGram-Docs/docs/como-contribuir/) antes de realizar alterações no projeto.

## Código de Conduta

Este projeto segue o [Código de Conduta](https://fga-eps-mds.github.io/MeasureSoftGram-Docs/docs/codigo-de-conduta/).

## Exportação de CSV dos dashboards

Cada gráfico de um dashboard declara o que exporta como um `CsvChart` (`src/shared/utils/exportCsv.ts`): o `name` que vai no nome do arquivo, as colunas (a chave do campo na linha e o título do cabeçalho) e as linhas, montadas com os dados que a tela já carregou, com os filtros aplicados e os valores sem arredondar.

```ts
import { CsvChart, CsvColumn } from '@utils/exportCsv';

type PairRow = { row: string; column: string; coefficient: number | null };

const columns: CsvColumn<PairRow>[] = [
  { key: 'row', title: 'Linha' },
  { key: 'column', title: 'Coluna' },
  { key: 'coefficient', title: 'Coeficiente' }
];

const chart: CsvChart<PairRow> = { name: 'matriz-correlacao', columns, rows };
```

- O botão "Exportar .csv" de cada gráfico vai no `headerAction` do `DashboardCard`: `<ExportCsvButton dashboard="relacoes" chart={chart} />`. Ele baixa `msgram-<dashboard>-<grafico>-<data>.csv` e fica desabilitado sem linhas.
- O botão do topo da página recebe os gráficos dela: `<ExportAllCsvButton dashboard="relacoes" charts={[...]} />`. Ele baixa `msgram-<dashboard>-<data>.zip`, com um CSV por gráfico com dados.
- O CSV é separado por vírgula e escapa vírgula, aspas e quebra de linha (RFC 4180). Um valor `null` fica vazio.

O exemplo completo é o dashboard "6. Relações e Correlações" (`formatCorrelationCsv`, em `src/shared/utils/formatCorrelationCharts.ts`).

O dashboard "4. Análise por Entidade" exporta o mapa de calor, a contribuição e o ranking dos piores pares (`formatEntityHeatmapCsv`, `formatEntityContributionCsv` e `formatEntityRankingCsv`, em `src/shared/utils/entityMatrix.ts`), sempre com a release e o nível escolhidos. A célula "sem dado" e a variação da primeira release ficam vazias.

O dashboard "5. Distribuição Estatística" exporta o histograma, a curva de densidade, o boxplot, a dispersão no tempo e o resumo estatístico (`formatDistributionCsvs`, em `src/shared/utils/formatDistributionCsv.ts`), sempre com a release, o repositório, o nível e a entidade escolhidos no começo de cada linha. Com menos de 3 análises, o CSV da densidade fica sem linhas e o botão dele aparece desabilitado no quadro vazio (`emptyHeaderAction` do `DashboardCard`).

O dashboard "1. Visão Geral de Qualidade" exporta os totais, o Indicador Total da Qualidade, o planejado × realizado e o radar (`formatTotalsCsv`, `formatIndicatorCsv`, `formatPlannedAccomplishedCsv` e `formatRadarCsv`, em `src/shared/utils/formatOverviewCsv.ts`), sempre com a release escolhida no começo de cada linha. O planejado × realizado e o radar levam só o repositório escolhido no seletor do card, e o realizado de uma característica sem análise fica vazio. Os totais entram só no `.zip`, e o radar tem o próprio botão ("Exportar .csv do radar") no mesmo card do planejado × realizado: quando um card tem mais de um gráfico, `ExportCsvButton` recebe `ariaLabel` para diferenciá-los.

O dashboard "2. Evolução Temporal" exporta um CSV por gráfico (`formatTemporalCsv`, em `src/shared/utils/formatTemporalCsv.ts`), só com as entidades filtradas na tela e a data no eixo escolhido (`yyyy-MM-dd` em dias, `yyyy-MM` em meses). O botão do gráfico sem dados aparece desabilitado (`emptyHeaderAction`), e o `.zip` leva só os gráficos com dados.

O dashboard "3. Estrutura das Medidas e Indicadores (Metamodelo)" exporta a árvore de configuração da release escolhida (`formatMetamodelCsv`, em `src/shared/utils/formatMetamodelCsv.ts`), com uma linha por nó em pré-ordem (mesmo com ramos colapsados na tela), o peso sem arredondar e os limiares mínimo e máximo apenas nas medidas. Por ter um único quadro, usa apenas o botão do card (`msgram-metamodelo-arvore-<data>.csv`), desabilitado no estado vazio (`emptyHeaderAction`).

Os gráficos de pulso (`formatProductPulseCsv` e `formatRepositoryPulseCsv`, em `src/shared/utils/formatPulseCsv.ts`) exportam as medições do período filtrado, em ordem de data, com o grau (A a E) da faixa do valor. O pulso do produto usa o botão dentro de `PulseChartFilters` (`exportAction`); o da tela do repositório fica no card e, junto com o `.zip` do topo, usa o mesmo `useRepositoryPulse`, que a página busca e passa ao card.

## Traduções (i18n)

A interface usa `i18next`/`react-i18next` com inglês como idioma-fonte. Os textos ficam em `public/locales/<idioma>/<namespace>.json` (`en` e `pt`), um arquivo por namespace do `useTranslation('<namespace>')`. O `pt` é traduzido no Weblate da Platform (profile `i18n`), que lê esses arquivos.

O [`i18next-cli`](https://github.com/i18next/i18next-cli) mantém o `en` em dia com o código, conforme o `i18next.config.ts`:

```bash
pnpm i18n:extract   # adiciona ao en as chaves usadas no código que ainda não existem
pnpm i18n:check     # falha (exit 1) e lista as chaves que faltam no en, sem gravar nada
```

- A extração só **adiciona** chaves. Chaves montadas em tempo de execução (``t(`status.${valor}`)``) não aparecem para o extrator, por isso nenhuma chave é removida automaticamente.
- Chaves novas entram só no `en`. O `pt` não recebe texto vazio: a tradução é feita no Weblate e, enquanto falta, o i18next mostra o texto em inglês.
- Fora de componentes React (formatadores de gráfico e de CSV, serviços), use a instância de `src/shared/i18n/i18n.ts` (`i18n.t('dashboards:chave')`). Constantes com texto (rótulos de níveis, colunas de CSV) usam `translatedRecord`/`translatedColumns`, que traduzem na hora da leitura e acompanham a troca de idioma.
- Mensagens que atravessam uma recarga (o flash do login e do logout) guardam a chave, e o `FlashMessage` traduz no idioma salvo.
- Os testes do Jest rodam em português: o `tests/jestSetup.ts` carrega o `pt` e o mock do `react-i18next` traduz de verdade, então as asserções usam o texto que a pessoa vê, como nos E2E.
- O `i18next-cli` exige Node 22.22.2+, 24.15+ ou 26+ (no Node 20 do projeto o `pnpm install` só avisa, mas o comando falha ao iniciar). Os comandos acima rodam na máquina de quem desenvolve; o build e os testes continuam no Node 20. Os jobs de CI que rodam o `i18next-cli` usam Node 24.
- O job **Template de traduções** do `test.yml` roda `pnpm i18n:check` e falha se faltar chave no `en`. A cada push no `develop`, o workflow `i18n.yml` roda `pnpm i18n:extract` e abre (ou atualiza) o PR `i18n/template` com as chaves novas; o Weblate devolve as traduções pelo PR `weblate/translations`.

## Testes E2E

Os testes de ponta a ponta usam o [Playwright](https://playwright.dev) só com Chromium e ficam em `e2e/**/*.e2e.ts`, fora do `src/` (o Jest, o `next lint` e o Sonar não os veem). Eles rodam contra a API simulada no navegador (`page.route` no `/bff/v1`), sem MSW: o build sobe sem `NEXT_PUBLIC_API_MOCKING` e uma chamada a `/bff/v1` sem handler faz o teste falhar. O que o servidor do Next pede ao Service por conta própria (validar o token da sessão, o client id do OAuth, trocar o code, encerrar a sessão) vai para um Service fake (`e2e/support/mock-service.mjs`), que o `webServer` sobe junto e o Next recebe como `SERVICE_URL`. Os testes com a tag `@oauth-servidor`, que trocam as respostas desse Service fake, ficam no projeto `oauth-servidor`, que roda um teste por vez.

```bash
pnpm exec playwright install chromium   # uma vez, baixa o navegador
pnpm e2e                                # build + next start + testes
pnpm e2e:ui                             # modo interativo
pnpm e2e --grep @US21.03                # só os testes de uma história
```

Fora do CI, o `webServer` do `playwright.config.ts` reaproveita um servidor que já esteja de pé em `http://localhost:3000`. O relatório fica em `playwright-report/` (`pnpm exec playwright show-report`); no CI, o workflow `e2e.yml` publica essa pasta como artefato do run, a evidência que vai na issue de aceitação.

### Como escrever um cenário

1. Importe `test` e `expect` de `e2e/support/fixtures.ts`. Esse teste base semeia a sessão fake (os cookies `msgram_token`, `msgram_provider` e `msgram_login_at`, como o login grava) e simula a API com os handlers comuns de `e2e/fixtures/common.ts`.
2. Descreva as respostas da página num módulo em `e2e/fixtures/<pagina>/`: JSONs no formato que o Service devolve e um objeto de handlers por cenário, com o caminho a partir de `/v1` como chave. O valor é o JSON da resposta, um `{ status, json, delayMs }` (ex.: `serverError`) ou uma função da URL, para escolher a resposta pela query.
3. Escolha o cenário no `describe` com `test.use({ scenario })`; para trocar uma resposta no meio do teste (um erro depois do carregamento, por exemplo), use `api.set(caminho, resposta)`.
4. Prefira seletores por papel e texto (`getByRole`, `getByText`) e os `data-testid` que a tela já tem; os gráficos são canvas, então verifique o resumo, os filtros, os estados do `DashboardCard` e os downloads.
5. Snapshot visual (`toHaveScreenshot`) só onde o DOM não basta, e pulado fora do CI (`test.skip(!process.env.CI, ...)`): a baseline é gerada no Linux do CI, nunca no Mac. Para gerar ou regravar, rode o workflow "Testes E2E" à mão (`gh workflow run e2e.yml --ref <branch> -f update_snapshots=true`), baixe o artefato `e2e-snapshots` e commite as imagens em `e2e/*-snapshots/`.

```ts
import { expect, test } from './support/fixtures';
import { comDados, DISTRIBUTION_PATH } from './fixtures/distribuicao';

test.describe('@US21.03-CA8 Resumo com desvio padrão e variância', () => {
  test.use({ scenario: comDados });

  test('lista o desvio padrão e a variância', async ({ page }) => {
    await page.goto(DISTRIBUTION_PATH);
    await expect(page.getByRole('region', { name: 'Resumo estatístico e IQR' })).toContainText('Desvio padrão');
  });
});
```

### Convenção de tags

O título do `describe` leva a história e o critério de aceitação: `@US21.03-CA8 <frase do critério>`. Assim `pnpm e2e --grep @US21.03` roda a história inteira, `--grep @US21.03-CA8` roda um critério, e o relatório mostra o critério ao lado do resultado. Um critério que não dá para automatizar fica marcado como manual na issue de aceitação, com o motivo.

## Licença

Este projeto é distribuído sob a licença [GNU AGPL-3.0](./LICENSE).
