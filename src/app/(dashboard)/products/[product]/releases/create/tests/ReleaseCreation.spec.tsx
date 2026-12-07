import { render, screen, fireEvent, act, waitFor, within } from '@testing-library/react';
import { toast } from 'react-toastify';
import { balanceMatrixService } from '@services/balanceMatrix';
import { useTranslation } from 'react-i18next';
import { productQuery } from '@services/product';
import { useRouter } from '@hooks/useRouter';
import { ahpService } from '@services/ahp';
import { mutate } from 'swr';
import { runGuardedNavigation } from '@utils/navigationGuard';
import ReleaseCreation from '../ReleaseCreation';

jest.mock('swr', () => {
  const actual = jest.requireActual('swr');
  return {
    __esModule: true,
    ...actual,
    mutate: jest.fn(() => Promise.resolve()),
  };
});

jest.mock('@hooks/useRouter', () => ({
  useRouter: jest.fn(),
}));

jest.setTimeout(30000);

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock('@services/api');
jest.mock('@services/product');
jest.mock('@services/balanceMatrix');
jest.mock('@services/ahp');

const dateErrorMsg = "Já existe uma release neste período"
const mockPush = jest.fn();

describe('ReleaseInfo Component', () => {
  beforeAll(() => {
    (useRouter as jest.Mock).mockReturnValue({
      isReady: true,
      query: { product: 'org-123-prod-456' },
      push: mockPush,
    });

    (productQuery.getPreConfigEntitiesRelationship as jest.Mock).mockResolvedValue({
      data: [
        {
          "id": 1,
          "key": "reliability",
          "name": "Reliability",
          "description": null,
          "subcharacteristics": [
            {
              "id": 4,
              "key": "maturity",
              "name": "Maturity",
              "description": null,
              "measures": [
                {
                  "id": 8,
                  "key": "ci_feedback_time",
                  "name": "Ci Feedback Time",
                  "description": null
                }
              ]
            }
          ]
        },
        {
          "id": 2,
          "key": "maintainability",
          "name": "Maintainability",
          "description": null,
          "subcharacteristics": [
            {
              "id": 1,
              "key": "modifiability",
              "name": "Modifiability",
              "description": null,
              "measures": [
                {
                  "id": 4,
                  "key": "non_complex_file_density",
                  "name": "Non Complex File Density",
                  "description": null
                },
                {
                  "id": 5,
                  "key": "commented_file_density",
                  "name": "Commented File Density",
                  "description": null
                }
              ]
            }
          ]
        },
        {
          "id": 3,
          "key": "functional_suitability",
          "name": "Functional Suitability",
          "description": null,
          "subcharacteristics": [
            {
              "id": 3,
              "key": "functional_completeness",
              "name": "Functional Completeness",
              "description": null,
              "measures": [
                {
                  "id": 7,
                  "key": "team_throughput",
                  "name": "Team Throughput",
                  "description": null
                }
              ]
            }
          ]
        }
      ],
    });

    (productQuery.getCurrentReleaseGoal as jest.Mock).mockResolvedValue({
      data: {
        "id": 11,
        "data": {
          "reliability": 100,
          "maintainability": 100,
          "functional_suitability": 100
        },
        "allow_dynamic": false
      },
    });

    (productQuery.getNextReleaseStartDate as jest.Mock).mockResolvedValue({
      data: {
        next_start_at: null,
        has_previous_release: false,
      },
    });

    (productQuery.getProductDefaultPreConfig as jest.Mock).mockResolvedValue({
      data: {
        "characteristics": [
          {
            "key": "reliability",
            "weight": 34,
            "subcharacteristics": [
              {
                "key": "testing_status",
                "weight": 50,
                "measures": [
                  {
                    "key": "passed_tests",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 1
                  },
                  {
                    "key": "test_builds",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 300000
                  },
                  {
                    "key": "test_coverage",
                    "weight": 34,
                    "min_threshold": 60,
                    "max_threshold": 100
                  }
                ]
              },
              {
                "key": "maturity",
                "weight": 50,
                "measures": [
                  {
                    "key": "ci_feedback_time",
                    "weight": 100,
                    "min_threshold": 1,
                    "max_threshold": 900
                  }
                ]
              }
            ]
          },
          {
            "key": "maintainability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "modifiability",
                "weight": 100,
                "measures": [
                  {
                    "key": "non_complex_file_density",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 10
                  },
                  {
                    "key": "commented_file_density",
                    "weight": 25,
                    "min_threshold": 10,
                    "max_threshold": 30
                  },
                  {
                    "key": "duplication_absense",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 5
                  },
                  {
                    "key": "technical_debt_ratio",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 20
                  }
                ]
              }
            ]
          },
          {
            "key": "functional_suitability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "functional_completeness",
                "weight": 100,
                "measures": [
                  {
                    "key": "team_throughput",
                    "weight": 100,
                    "min_threshold": 45,
                    "max_threshold": 100
                  }
                ]
              }
            ]
          }
        ]
      },
    });

    (productQuery.getProductCurrentPreConfig as jest.Mock).mockResolvedValue({
      data: {
        "id": 14,
        "name": "Acacia",
        "data": {
          "characteristics": [
            {
              "key": "reliability",
              "weight": 46,
              "subcharacteristics": [
                {
                  "key": "maturity",
                  "weight": 100,
                  "measures": [
                    {
                      "key": "ci_feedback_time",
                      "weight": 100,
                      "metrics": [
                        {
                          "key": "sum_ci_feedback_times"
                        },
                        {
                          "key": "total_builds"
                        }
                      ],
                      "max_threshold": 900,
                      "min_threshold": 1
                    }
                  ]
                }
              ]
            },
            {
              "key": "maintainability",
              "weight": 33,
              "subcharacteristics": [
                {
                  "key": "modifiability",
                  "weight": 100,
                  "measures": [
                    {
                      "key": "non_complex_file_density",
                      "weight": 33,
                      "metrics": [
                        {
                          "key": "functions"
                        },
                        {
                          "key": "complexity"
                        }
                      ],
                      "max_threshold": 10,
                      "min_threshold": 0
                    },
                    {
                      "key": "commented_file_density",
                      "weight": 67,
                      "metrics": [
                        {
                          "key": "comment_lines_density"
                        }
                      ],
                      "max_threshold": 30,
                      "min_threshold": 10
                    }
                  ]
                }
              ]
            },
            {
              "key": "functional_suitability",
              "weight": 21,
              "subcharacteristics": [
                {
                  "key": "functional_completeness",
                  "weight": 100,
                  "measures": [
                    {
                      "key": "team_throughput",
                      "weight": 100,
                      "metrics": [
                        {
                          "key": "total_issues"
                        },
                        {
                          "key": "resolved_issues"
                        }
                      ],
                      "max_threshold": 100,
                      "min_threshold": 45
                    }
                  ]
                }
              ]
            }
          ]
        },
        "created_at": "2024-09-01T00:08:41.371226-03:00",
        "created_config": true
      },
    });

    (balanceMatrixService.getBalanceMatrix as jest.Mock).mockResolvedValue({
      data: {
        "count": 3,
        "next": null,
        "previous": null,
        "result": {
          "functional_suitability": {
            "+": [
              "reliability",
              "maintainability"
            ],
            "-": []
          },
          "reliability": {
            "+": [
              "functional_suitability",
              "maintainability"
            ],
            "-": []
          },
          "maintainability": {
            "+": [
              "functional_suitability",
              "reliability"
            ],
            "-": []
          }
        }
      },
    });

    (productQuery.createProductRelease as jest.Mock).mockResolvedValue({
      data: {},
    });

    (productQuery.getIsReleaseValid as jest.Mock).mockResolvedValue({
      data: { "message": "Parametros válidos para criação de Release" },
    });

    (productQuery.postPreConfig as jest.Mock).mockResolvedValue({
      data: {},
    });

    (productQuery.createProductGoal as jest.Mock).mockResolvedValue({
      data: { id: 1 },
    });

    (productQuery.updateReleaseEndDate as jest.Mock).mockResolvedValue({
      data: {
        "end_at": "2024-02-05T23:59:59Z"
      },
    });
  });

  it('should render the component correctly', async () => {
    await act(async () => {
      render(<ReleaseCreation />);
    });
    const { t } = useTranslation('plan_release');
    expect(screen.getByText(t('planRelease'))).toBeInTheDocument();
  });

  it('should navigate through steps', async () => {
    await act(async () => {
      render(<ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseIntput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseIntput, { target: { value: 'release 1' } });

    const nextButton = await screen.findByRole("button", { name: t('next') });
    fireEvent.click(nextButton);

    expect(screen.getByText(t('basicConfig'))).toBeInTheDocument();
  });

  it('should test the useEffect error path', async () => {
    (productQuery.getCurrentReleaseGoal as jest.Mock).mockRejectedValue(new Error('Erro ao buscar a configuração atual do produto'));

    await act(async () => {
      render(<ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');
    expect(screen.getByText(t('planRelease'))).toBeInTheDocument();
  });

  it('should navigate through steps correctly', async () => {
    (productQuery.getProductDefaultPreConfig as jest.Mock).mockResolvedValue({
      data: {
        "characteristics": [
          {
            "key": "reliability",
            "weight": 34,
            "subcharacteristics": [
              {
                "key": "testing_status",
                "weight": 50,
                "measures": [
                  {
                    "key": "passed_tests",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 1
                  },
                  {
                    "key": "test_builds",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 300000
                  },
                  {
                    "key": "test_coverage",
                    "weight": 34,
                    "min_threshold": 60,
                    "max_threshold": 100
                  }
                ]
              },
              {
                "key": "maturity",
                "weight": 50,
                "measures": [
                  {
                    "key": "ci_feedback_time",
                    "weight": 100,
                    "min_threshold": 1,
                    "max_threshold": 900
                  }
                ]
              }
            ]
          },
          {
            "key": "maintainability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "modifiability",
                "weight": 100,
                "measures": [
                  {
                    "key": "non_complex_file_density",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 10
                  },
                  {
                    "key": "commented_file_density",
                    "weight": 25,
                    "min_threshold": 10,
                    "max_threshold": 30
                  },
                  {
                    "key": "duplication_absense",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 5
                  },
                  {
                    "key": "technical_debt_ratio",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 20
                  }
                ]
              }
            ]
          },
          {
            "key": "functional_suitability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "functional_completeness",
                "weight": 100,
                "measures": [
                  {
                    "key": "team_throughput",
                    "weight": 100,
                    "min_threshold": 45,
                    "max_threshold": 100
                  }
                ]
              }
            ]
          }
        ]
      },
    });

    await act(async () => {
      render(<ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;
    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    fireEvent.click(screen.getByLabelText(t('startingPointNew')));

    await avancarAteOBalanceamento();
    expect(screen.getByText(t('balanceCharacteristics'))).toBeInTheDocument();
  });

  it('should create release', async () => {
    (productQuery.getProductDefaultPreConfig as jest.Mock).mockResolvedValue({
      data: {
        "characteristics": [
          {
            "key": "reliability",
            "weight": 34,
            "subcharacteristics": [
              {
                "key": "testing_status",
                "weight": 50,
                "measures": [
                  {
                    "key": "passed_tests",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 1
                  },
                  {
                    "key": "test_builds",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 300000
                  },
                  {
                    "key": "test_coverage",
                    "weight": 34,
                    "min_threshold": 60,
                    "max_threshold": 100
                  }
                ]
              },
              {
                "key": "maturity",
                "weight": 50,
                "measures": [
                  {
                    "key": "ci_feedback_time",
                    "weight": 100,
                    "min_threshold": 1,
                    "max_threshold": 900
                  }
                ]
              }
            ]
          },
          {
            "key": "maintainability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "modifiability",
                "weight": 100,
                "measures": [
                  {
                    "key": "non_complex_file_density",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 10
                  },
                  {
                    "key": "commented_file_density",
                    "weight": 25,
                    "min_threshold": 10,
                    "max_threshold": 30
                  },
                  {
                    "key": "duplication_absense",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 5
                  },
                  {
                    "key": "technical_debt_ratio",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 20
                  }
                ]
              }
            ]
          },
          {
            "key": "functional_suitability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "functional_completeness",
                "weight": 100,
                "measures": [
                  {
                    "key": "team_throughput",
                    "weight": 100,
                    "min_threshold": 45,
                    "max_threshold": 100
                  }
                ]
              }
            ]
          }
        ]
      },
    });

    await act(async () => {
      render(
        <ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    fireEvent.click(screen.getByLabelText(t('startingPointNew')));

    await avancarAteOBalanceamento();

    fireEvent.click(await screen.findByText(t('end'), { selector: 'button' }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/products/org-123-prod-456/releases/'));
    expect(productQuery.createProductRelease).toHaveBeenCalled();
  });

  it('should test error characteristic weight', async () => {
    (productQuery.getProductDefaultPreConfig as jest.Mock).mockResolvedValue({
      data: {
        "characteristics": [
          {
            "key": "reliability",
            "weight": 2,
            "subcharacteristics": [
              {
                "key": "testing_status",
                "weight": 50,
                "measures": [
                  {
                    "key": "passed_tests",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 1
                  },
                  {
                    "key": "test_builds",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 300000
                  },
                  {
                    "key": "test_coverage",
                    "weight": 34,
                    "min_threshold": 60,
                    "max_threshold": 100
                  }
                ]
              },
              {
                "key": "maturity",
                "weight": 50,
                "measures": [
                  {
                    "key": "ci_feedback_time",
                    "weight": 100,
                    "min_threshold": 1,
                    "max_threshold": 900
                  }
                ]
              }
            ]
          },
          {
            "key": "maintainability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "modifiability",
                "weight": 100,
                "measures": [
                  {
                    "key": "non_complex_file_density",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 10
                  },
                  {
                    "key": "commented_file_density",
                    "weight": 25,
                    "min_threshold": 10,
                    "max_threshold": 30
                  },
                  {
                    "key": "duplication_absense",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 5
                  },
                  {
                    "key": "technical_debt_ratio",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 20
                  }
                ]
              }
            ]
          },
          {
            "key": "functional_suitability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "functional_completeness",
                "weight": 100,
                "measures": [
                  {
                    "key": "team_throughput",
                    "weight": 100,
                    "min_threshold": 45,
                    "max_threshold": 100
                  }
                ]
              }
            ]
          }
        ]
      },
    });

    await act(async () => {
      render(<ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    await clickButtonAndWaitFor(t('next'), t('defineUsedCharacteristics'));
    await clickButtonAndWaitFor(t('next'), t('weightMethodDescription'));
    fireEvent.click(screen.getByLabelText(t('methodQuantitative')));
    await clickButtonAndWaitFor(t('next'), t('defineCharacteristics'));

    // Soma das características diferente de 100: mensagem no grupo e Avançar bloqueado.
    expect(screen.getByTestId('sum-error-characteristics')).toBeInTheDocument();
    expect(screen.getByText(t('next'), { selector: 'button' })).toBeDisabled();
  });

  async function clickButtonAndWaitFor(buttonName: string, expectedText: string) {
    const Btn = await screen.findByText(buttonName, { selector: 'button' });
    fireEvent.click(Btn);
    expect(await screen.findByText(expectedText)).toBeInTheDocument();
  }

  /** Criar Release → Definir entidades → forma (quantitativa) → porcentagens → Resumo → Balancear. */
  async function avancarAteOBalanceamento() {
    await clickButtonAndWaitFor('next', 'defineUsedCharacteristics');
    await clickButtonAndWaitFor('next', 'weightMethodDescription');
    fireEvent.click(screen.getByLabelText('methodQuantitative'));
    await clickButtonAndWaitFor('next', 'defineCharacteristics');
    await clickButtonAndWaitFor('next', 'summaryTitle');
    await clickButtonAndWaitFor('next', 'balanceGoal');
  }

  it('should test back button', async () => {
    (productQuery.getProductDefaultPreConfig as jest.Mock).mockResolvedValue({
      data: {
        "characteristics": [
          {
            "key": "reliability",
            "weight": 34,
            "subcharacteristics": [
              {
                "key": "testing_status",
                "weight": 50,
                "measures": [
                  {
                    "key": "passed_tests",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 1
                  },
                  {
                    "key": "test_builds",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 300000
                  },
                  {
                    "key": "test_coverage",
                    "weight": 34,
                    "min_threshold": 60,
                    "max_threshold": 100
                  }
                ]
              },
              {
                "key": "maturity",
                "weight": 50,
                "measures": [
                  {
                    "key": "ci_feedback_time",
                    "weight": 100,
                    "min_threshold": 1,
                    "max_threshold": 900
                  }
                ]
              }
            ]
          },
          {
            "key": "maintainability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "modifiability",
                "weight": 100,
                "measures": [
                  {
                    "key": "non_complex_file_density",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 10
                  },
                  {
                    "key": "commented_file_density",
                    "weight": 25,
                    "min_threshold": 10,
                    "max_threshold": 30
                  },
                  {
                    "key": "duplication_absense",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 5
                  },
                  {
                    "key": "technical_debt_ratio",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 20
                  }
                ]
              }
            ]
          },
          {
            "key": "functional_suitability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "functional_completeness",
                "weight": 100,
                "measures": [
                  {
                    "key": "team_throughput",
                    "weight": 100,
                    "min_threshold": 45,
                    "max_threshold": 100
                  }
                ]
              }
            ]
          }
        ]
      },
    });

    await act(async () => {
      render(
        <ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    fireEvent.click(screen.getByLabelText(t('startingPointNew')));

    await avancarAteOBalanceamento();
    await clickButtonAndWaitFor(t('back'), t('summaryTitle'));
    await clickButtonAndWaitFor(t('back'), t('defineCharacteristics'));
    await clickButtonAndWaitFor(t('back'), t('weightMethodDescription'));
    await clickButtonAndWaitFor(t('back'), t('defineUsedCharacteristics'));
    await clickButtonAndWaitFor(t('back'), t('basicConfig'));
  });

  it('should test checks values', async () => {
    (productQuery.getProductDefaultPreConfig as jest.Mock).mockResolvedValue({
      data: {
        "characteristics": [
          {
            "key": "reliability",
            "weight": 34,
            "subcharacteristics": [
              {
                "key": "testing_status",
                "weight": 50,
                "measures": [
                  {
                    "key": "passed_tests",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 1
                  },
                  {
                    "key": "test_builds",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 300000
                  },
                  {
                    "key": "test_coverage",
                    "weight": 34,
                    "min_threshold": 60,
                    "max_threshold": 100
                  }
                ]
              },
              {
                "key": "maturity",
                "weight": 50,
                "measures": [
                  {
                    "key": "ci_feedback_time",
                    "weight": 100,
                    "min_threshold": 1,
                    "max_threshold": 900
                  }
                ]
              }
            ]
          },
          {
            "key": "maintainability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "modifiability",
                "weight": 100,
                "measures": [
                  {
                    "key": "non_complex_file_density",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 10
                  },
                  {
                    "key": "commented_file_density",
                    "weight": 25,
                    "min_threshold": 10,
                    "max_threshold": 30
                  },
                  {
                    "key": "duplication_absense",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 5
                  },
                  {
                    "key": "technical_debt_ratio",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 20
                  }
                ]
              }
            ]
          },
          {
            "key": "functional_suitability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "functional_completeness",
                "weight": 100,
                "measures": [
                  {
                    "key": "team_throughput",
                    "weight": 100,
                    "min_threshold": 45,
                    "max_threshold": 100
                  }
                ]
              }
            ]
          }
        ]
      },
    });

    await act(async () => {
      render(
        <ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    fireEvent.click(screen.getByLabelText(t('startingPointNew')));

    await avancarAteOBalanceamento();

    fireEvent.click(await screen.findByText(t('allowBalanceGoal')));
    expect(await screen.findByText(t("balanceGoal"))).toBeInTheDocument();
  });

  it('should test modal back', async () => {
    (productQuery.getProductDefaultPreConfig as jest.Mock).mockResolvedValue({
      data: {
        characteristics: [
          {
            key: 'reliability',
            weight: 34,
            subcharacteristics: [
              {
                key: 'testing_status',
                weight: 50,
                measures: [
                  {
                    key: 'passed_tests',
                    weight: 33,
                    min_threshold: 0,
                    max_threshold: 1
                  },
                  {
                    key: 'test_builds',
                    weight: 33,
                    min_threshold: 0,
                    max_threshold: 300000
                  },
                  {
                    key: 'test_coverage',
                    weight: 34,
                    min_threshold: 60,
                    max_threshold: 100
                  }
                ]
              },
              {
                key: 'maturity',
                weight: 50,
                measures: [
                  {
                    key: 'ci_feedback_time',
                    weight: 100,
                    min_threshold: 1,
                    max_threshold: 900
                  }
                ]
              }
            ]
          },
          {
            key: 'maintainability',
            weight: 33,
            subcharacteristics: [
              {
                "key": "modifiability",
                "weight": 100,
                "measures": [
                  {
                    "key": "non_complex_file_density",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 10
                  },
                  {
                    "key": "commented_file_density",
                    "weight": 25,
                    "min_threshold": 10,
                    "max_threshold": 30
                  },
                  {
                    "key": "duplication_absense",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 5
                  },
                  {
                    "key": "technical_debt_ratio",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 20
                  }
                ]
              }
            ]
          },
          {
            key: 'functional_suitability',
            weight: 33,
            subcharacteristics: [
              {
                key: 'functional_completeness',
                weight: 100,
                measures: [
                  {
                    key: 'team_throughput',
                    weight: 100,
                    min_threshold: 45,
                    max_threshold: 100
                  }
                ]
              }
            ]
          }
        ]
      },
    });

    await act(async () => {
      render(<ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;
    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    fireEvent.click(screen.getByLabelText(t('startingPointNew')));

    // Avança passo a passo de forma estável
    await avancarAteOBalanceamento();

    // Clica no switch de permitir balanço dinâmico (abre o modal de confirmação)
    const switchBtn = await screen.findByText(t('allowBalanceGoal'));
    fireEvent.click(switchBtn);

    // No modal, clica em dispensar/voltar
    const dismissBtn = await screen.findByTestId('dismissBtnClick');
    fireEvent.click(dismissBtn);

    expect(screen.getByText(t("balanceGoal"))).toBeInTheDocument();
  });

  it('should test checks values_2', async () => {
    (productQuery.getProductDefaultPreConfig as jest.Mock).mockResolvedValue({
      data: {
        "characteristics": [
          {
            "key": "reliability",
            "weight": 34,
            "subcharacteristics": [
              {
                "key": "testing_status",
                "weight": 50,
                "measures": [
                  {
                    "key": "passed_tests",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 1
                  },
                  {
                    "key": "test_builds",
                    "weight": 33,
                    "min_threshold": 0,
                    "max_threshold": 300000
                  },
                  {
                    "key": "test_coverage",
                    "weight": 34,
                    "min_threshold": 60,
                    "max_threshold": 100
                  }
                ]
              },
              {
                "key": "maturity",
                "weight": 50,
                "measures": [
                  {
                    "key": "ci_feedback_time",
                    "weight": 100,
                    "min_threshold": 1,
                    "max_threshold": 900
                  }
                ]
              }
            ]
          },
          {
            "key": "maintainability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "modifiability",
                "weight": 100,
                "measures": [
                  {
                    "key": "non_complex_file_density",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 10
                  },
                  {
                    "key": "commented_file_density",
                    "weight": 25,
                    "min_threshold": 10,
                    "max_threshold": 30
                  },
                  {
                    "key": "duplication_absense",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 5
                  },
                  {
                    "key": "technical_debt_ratio",
                    "weight": 25,
                    "min_threshold": 0,
                    "max_threshold": 20
                  }
                ]
              }
            ]
          },
          {
            "key": "functional_suitability",
            "weight": 33,
            "subcharacteristics": [
              {
                "key": "functional_completeness",
                "weight": 100,
                "measures": [
                  {
                    "key": "team_throughput",
                    "weight": 100,
                    "min_threshold": 45,
                    "max_threshold": 100
                  }
                ]
              }
            ]
          }
        ]
      },
    });

    await act(async () => {
      render(
        <ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    fireEvent.click(screen.getByLabelText(t('startingPointNew')));

    const nextButton = screen.getByText(/Next/i);

    fireEvent.click(nextButton);
    fireEvent.click(nextButton);

    const changeRefValuesSwitch = await screen.findByLabelText(t('changeRefValues'));
    fireEvent.click(changeRefValuesSwitch);
    expect(changeRefValuesSwitch).toBeChecked();
  });

  it('should test release date change', async () => {
    const mockError = new Error('Erro ao verificar release') as any;
    mockError.response = {
      data: {
        detail: dateErrorMsg,
        release: {
          id: 123,
        },
      },
    };

    // Mock the API call to return a rejected promise with the custom error
    (productQuery.getIsReleaseValid as jest.Mock).mockRejectedValue(mockError);

    await act(async () => {
      render(
        <ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    const nextButton = screen.getByText(/Next/i);
    fireEvent.click(nextButton);

    fireEvent.click(await screen.findByTestId("confirmBtnClick"));

    await waitFor(() => expect(screen.queryByTestId("confirmBtnClick")).not.toBeInTheDocument());
    expect(screen.getByText(t("defineEntities"))).toBeInTheDocument();
  });

  it('should test return release date modal', async () => {
    const mockError = new Error('Erro ao verificar release') as any;
    mockError.response = {
      data: {
        detail: dateErrorMsg,
        release: {
          id: 123,
        },
      },
    };

    // Mock the API call to return a rejected promise with the custom error
    (productQuery.getIsReleaseValid as jest.Mock).mockRejectedValue(mockError);

    await act(async () => {
      render(
        <ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    const nextButton = screen.getByText(/Next/i);
    fireEvent.click(nextButton);

    fireEvent.click(await screen.findByTestId("dismissBtnClick"));

    await waitFor(() => expect(screen.queryByTestId("dismissBtnClick")).not.toBeInTheDocument());
    expect(screen.getByText(t("defineEntities"))).toBeInTheDocument();
  });

  it('should test close release date modal', async () => {
    const mockError = new Error('Erro ao verificar release') as any;
    mockError.response = {
      data: {
        detail: dateErrorMsg,
        release: {
          id: 123,
        },
      },
    };

    // Mock the API call to return a rejected promise with the custom error
    (productQuery.getIsReleaseValid as jest.Mock).mockRejectedValue(mockError);

    await act(async () => {
      render(
        <ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');

    const releaseNameInput = screen.getByTestId('apelido-release') as HTMLInputElement;

    fireEvent.change(releaseNameInput, { target: { value: "Nome Teste" } });

    const nextButton = screen.getByText(/Next/i);
    fireEvent.click(nextButton);

    fireEvent.click(await screen.findByTestId("iconCloseDateModal"));

    await waitFor(() => expect(screen.queryByTestId("iconCloseDateModal")).not.toBeInTheDocument());
    expect(screen.getByText(t("defineEntities"))).toBeInTheDocument();
  });

  it('dispara as 5 buscas iniciais em paralelo', async () => {
    const pending = () => new Promise(() => {});
    const calls = [
      productQuery.getPreConfigEntitiesRelationship,
      productQuery.getCurrentReleaseGoal,
      productQuery.getProductDefaultPreConfig,
      productQuery.getProductCurrentPreConfig,
      balanceMatrixService.getBalanceMatrix
    ] as jest.Mock[];
    calls.forEach((fn) => {
      fn.mockClear();
      fn.mockImplementationOnce(pending);
    });

    await act(async () => {
      render(<ReleaseCreation />);
    });

    calls.forEach((fn) => expect(fn).toHaveBeenCalledTimes(1));
  });

  it('usa o fallback do goal e segue carregando as configurações quando o goal falha', async () => {
    (productQuery.getCurrentReleaseGoal as jest.Mock).mockRejectedValueOnce(new Error('sem goal'));
    (productQuery.getProductDefaultPreConfig as jest.Mock).mockClear();
    (balanceMatrixService.getBalanceMatrix as jest.Mock).mockClear();

    await act(async () => {
      render(<ReleaseCreation />);
    });

    const { t } = useTranslation('plan_release');
    expect(screen.getByText(t('planRelease'))).toBeInTheDocument();
    expect(productQuery.getProductDefaultPreConfig).toHaveBeenCalledTimes(1);
    expect(balanceMatrixService.getBalanceMatrix).toHaveBeenCalledTimes(1);
  });

  describe('ponto de partida da configuração (US13.01)', () => {
    beforeEach(() => {
      (productQuery.postPreConfig as jest.Mock).mockClear();
      (productQuery.createProductRelease as jest.Mock).mockClear();
      // Testes anteriores deixam getIsReleaseValid rejeitando (conflito de datas).
      (productQuery.getIsReleaseValid as jest.Mock).mockResolvedValue({
        data: { "message": "Parametros válidos para criação de Release" },
      });
    });

    async function preencherReleaseEEscolher(opcao: string) {
      await act(async () => {
        render(<ReleaseCreation />);
      });
      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Nome Teste' } });
      fireEvent.click(screen.getByLabelText(opcao));
    }

    it('com a última configuração vai direto ao balanceamento e não regrava a configuração', async () => {
      const { t } = useTranslation('plan_release');
      await preencherReleaseEEscolher(t('startingPointLast'));

      expect(screen.queryByText(t('defineEntities'))).not.toBeInTheDocument();

      fireEvent.click(await screen.findByText(t('next'), { selector: 'button' }));
      expect(await screen.findByText(t('balanceGoal'))).toBeInTheDocument();

      fireEvent.click(await screen.findByText(t('end'), { selector: 'button' }));
      await waitFor(() => expect(productQuery.createProductRelease).toHaveBeenCalled());
      expect(productQuery.postPreConfig).not.toHaveBeenCalled();
    });

    it('com o padrão vai direto ao balanceamento e grava a configuração padrão', async () => {
      const { t } = useTranslation('plan_release');
      await preencherReleaseEEscolher(t('startingPointDefault'));

      fireEvent.click(await screen.findByText(t('next'), { selector: 'button' }));
      expect(await screen.findByText(t('balanceGoal'))).toBeInTheDocument();

      fireEvent.click(await screen.findByText(t('end'), { selector: 'button' }));
      await waitFor(() => expect(productQuery.createProductRelease).toHaveBeenCalled());
      expect(productQuery.postPreConfig).toHaveBeenCalledWith('org', '123', expect.objectContaining({
        name: 'prod',
        data: expect.objectContaining({ characteristics: expect.any(Array) }),
      }));
    });

    it('volta a mostrar a etapa de pesos ao trocar para definir novos pesos', async () => {
      const { t } = useTranslation('plan_release');
      await preencherReleaseEEscolher(t('startingPointLast'));
      expect(screen.queryByText(t('defineEntities'))).not.toBeInTheDocument();

      fireEvent.click(screen.getByLabelText(t('startingPointNew')));
      expect(screen.getByText(t('defineEntities'))).toBeInTheDocument();
    });
  });

  describe('definir entidades e pesos (US13.01)', () => {
    beforeEach(() => {
      (productQuery.getIsReleaseValid as jest.Mock).mockResolvedValue({
        data: { "message": "Parametros válidos para criação de Release" },
      });
    });

    async function abrirDefinirEntidades() {
      await act(async () => {
        render(<ReleaseCreation />);
      });
      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Nome Teste' } });
      await clickButtonAndWaitFor('next', 'defineUsedCharacteristics');
    }

    it('EDITAR no resumo volta às porcentagens', async () => {
      await abrirDefinirEntidades();
      await clickButtonAndWaitFor('next', 'weightMethodDescription');
      fireEvent.click(screen.getByLabelText('methodQuantitative'));
      await clickButtonAndWaitFor('next', 'defineCharacteristics');
      await clickButtonAndWaitFor('next', 'summaryTitle');

      fireEvent.click(within(screen.getByTestId('summary-group-characteristics')).getByText('edit'));
      expect(await screen.findByText('defineCharacteristics')).toBeInTheDocument();
    });

    it('não avança com característica sem nenhuma subcaracterística marcada', async () => {
      const toastError = jest.spyOn(toast, 'error');
      await abrirDefinirEntidades();

      const subcaracteristicas = within(document.getElementById('SubCarAccordion-maintainability') as HTMLElement);
      subcaracteristicas.getAllByRole('checkbox').forEach(checkbox => fireEvent.click(checkbox));
      fireEvent.click(screen.getByText('next', { selector: 'button' }));

      await waitFor(() => expect(toastError).toHaveBeenCalledWith('entitiesEmptyGroupError', expect.anything()));
      expect(screen.getByText('defineUsedCharacteristics')).toBeInTheDocument();
    });
  });

  describe('pesos por comparação (US13.01)', () => {
    beforeEach(() => {
      (productQuery.postPreConfig as jest.Mock).mockClear();
      (productQuery.getIsReleaseValid as jest.Mock).mockResolvedValue({
        data: { "message": "Parametros válidos para criação de Release" },
      });
      // Prévia com pesos iguais (o cálculo real é do Core; aqui só o contrato importa).
      (ahpService.calculateGroup as jest.Mock).mockImplementation((_org: string, _prod: string, { entities }: { entities: string[] }) => {
        const base = Math.floor(100 / entities.length);
        const rest = 100 - base * entities.length;
        const weights = Object.fromEntries(entities.map((entity, index) => [entity, base + (index < rest ? 1 : 0)]));
        return Promise.resolve({
          data: { priorities: {}, weights, consistency_ratio: entities.length > 2 ? 0 : null, consistent: true, cr_threshold: 0.1, conflict: null },
        });
      });
    });

    const nextButton = () => screen.getByText((content, element) =>
      element?.tagName === 'BUTTON' && (content === 'next' || content === 'nextGroup'));

    it('compara todos os grupos, mostra o resumo com os selos AHP e finaliza', async () => {
      await act(async () => {
        render(<ReleaseCreation />);
      });
      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Nome Teste' } });
      await clickButtonAndWaitFor('next', 'defineUsedCharacteristics');
      await clickButtonAndWaitFor('next', 'weightMethodDescription');
      expect(screen.getByLabelText('methodQualitative')).toBeChecked();
      await clickButtonAndWaitFor('next', 'groupProgress');

      for (let guard = 0; guard < 20 && !screen.queryByText('summaryTitle'); guard++) {
        screen.queryAllByTestId(/^pair-[^]*$/)
          .filter(element => !element.dataset.testid?.endsWith('-intensity-select'))
          .forEach(pair => fireEvent.click(within(pair).getByLabelText('equallyImportant')));
        await waitFor(() => expect(nextButton()).toBeEnabled());
        await act(async () => {
          fireEvent.click(nextButton());
        });
      }

      expect(await screen.findByText('summaryTitle')).toBeInTheDocument();
      expect(within(screen.getByTestId('summary-group-characteristics')).getByText('badgeAhp')).toBeInTheDocument();

      await clickButtonAndWaitFor('next', 'balanceGoal');
      fireEvent.click(await screen.findByText('end', { selector: 'button' }));
      await waitFor(() => expect(productQuery.postPreConfig).toHaveBeenCalled());

      // As comparações vão junto com a configuração, uma por grupo de 2+ entidades.
      const [, , payload] = (productQuery.postPreConfig as jest.Mock).mock.calls[0];
      expect(payload.comparisons.length).toBeGreaterThan(0);
      expect(payload.comparisons[0]).toEqual(expect.objectContaining({
        group_path: 'characteristics',
        accepted_inconsistent: false,
        entities: payload.data.characteristics.map((c: { key: string }) => c.key),
      }));
      payload.comparisons.forEach((comparison: { entities: string[]; answers: unknown[] }) => {
        const n = comparison.entities.length;
        expect(comparison.answers).toHaveLength((n * (n - 1)) / 2);
      });
    });

    it('pede novas comparações após editar pesos no método quantitativo e voltar ao AHP', async () => {
      await act(async () => { render(<ReleaseCreation />); });
      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Troca de método' } });
      await clickButtonAndWaitFor('next', 'defineUsedCharacteristics');
      await clickButtonAndWaitFor('next', 'weightMethodDescription');
      await clickButtonAndWaitFor('next', 'groupProgress');
      screen.getAllByTestId(/^pair-[^]*$/)
        .filter(element => !element.dataset.testid?.endsWith('-intensity-select'))
        .forEach(pair => fireEvent.click(within(pair).getByLabelText('equallyImportant')));
      await waitFor(() => expect(nextButton()).toBeEnabled());

      fireEvent.click(screen.getByText('defineWeights', { selector: 'button' }));
      fireEvent.click(screen.getByLabelText('methodQuantitative'));
      await clickButtonAndWaitFor('next', 'defineCharacteristics');
      fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '60' } });
      fireEvent.click(screen.getByText('defineWeights', { selector: 'button' }));
      fireEvent.click(screen.getByLabelText('methodQualitative'));
      await clickButtonAndWaitFor('next', 'groupProgress');
      expect(nextButton()).toBeDisabled();
      expect(screen.queryByText('consistencyOkBody')).not.toBeInTheDocument();
    });

    it('bloqueia o Próximo grupo até o grupo estar respondido', async () => {
      await act(async () => {
        render(<ReleaseCreation />);
      });
      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Nome Teste' } });
      await clickButtonAndWaitFor('next', 'defineUsedCharacteristics');
      await clickButtonAndWaitFor('next', 'weightMethodDescription');
      await clickButtonAndWaitFor('next', 'groupProgress');

      expect(nextButton()).toBeDisabled();
      expect(nextButton()).toHaveTextContent('nextGroup');

      await clickButtonAndWaitFor('back', 'weightMethodDescription');
    });
  });

  describe('sair sem salvar e erros ao gravar (US13.01)', () => {
    beforeEach(() => {
      (productQuery.postPreConfig as jest.Mock).mockClear();
      (productQuery.getIsReleaseValid as jest.Mock).mockResolvedValue({
        data: { "message": "Parametros válidos para criação de Release" },
      });
    });

    it('depois de começar o planejamento, pede confirmação para sair e não grava nada', async () => {
      await act(async () => {
        render(<ReleaseCreation />);
      });
      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Nome Teste' } });
      await clickButtonAndWaitFor('next', 'defineUsedCharacteristics');

      const navigate = jest.fn();
      act(() => runGuardedNavigation(navigate));

      expect(await screen.findByText('leaveWithoutSavingText')).toBeInTheDocument();
      expect(navigate).not.toHaveBeenCalled();

      fireEvent.click(screen.getByText('leaveWithoutSaving'));
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(productQuery.postPreConfig).not.toHaveBeenCalled();
    });

    it('mostra a mensagem do Service quando ele recusa a configuração', async () => {
      const toastError = jest.spyOn(toast, 'error');
      (productQuery.postPreConfig as jest.Mock).mockRejectedValueOnce({
        response: { data: { non_field_errors: ['The sum of weights of characteristics is not 100'] } },
      });

      await act(async () => {
        render(<ReleaseCreation />);
      });
      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Nome Teste' } });
      fireEvent.click(screen.getByLabelText('startingPointDefault'));
      await clickButtonAndWaitFor('next', 'balanceGoal');
      fireEvent.click(await screen.findByText('end', { selector: 'button' }));

      await waitFor(() => expect(toastError).toHaveBeenCalledWith('The sum of weights of characteristics is not 100', expect.anything()));
    });

    it('não grava se faltam comparações e volta para o grupo pendente', async () => {
      const toastError = jest.spyOn(toast, 'error');
      await act(async () => {
        render(<ReleaseCreation />);
      });
      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Nome Teste' } });
      await clickButtonAndWaitFor('next', 'defineUsedCharacteristics');

      // Pelo breadcrumb dá para pular a comparação.
      fireEvent.click(screen.getByText('balanceCharacteristics', { selector: 'button' }));
      fireEvent.click(await screen.findByText('end', { selector: 'button' }));

      await waitFor(() => expect(toastError).toHaveBeenCalledWith('submitPendingComparisons', expect.anything()));
      expect(await screen.findByText('groupProgress')).toBeInTheDocument();
      expect(productQuery.postPreConfig).not.toHaveBeenCalled();
    });

    it('preenche e trava start_at quando há release anterior e omite start_at ao criar release', async () => {
      (productQuery.getNextReleaseStartDate as jest.Mock).mockResolvedValueOnce({
        data: {
          next_start_at: '2026-06-11T00:00:00',
          has_previous_release: true,
        },
      });
      (productQuery.createProductRelease as jest.Mock).mockClear();

      await act(async () => {
        render(<ReleaseCreation />);
      });

      const startInput = screen.getByTestId('inicio-release') as HTMLInputElement;
      expect(startInput.value).toBe('2026-06-11');
      expect(startInput).toBeDisabled();
      expect(screen.getByText('releaseIniDateLocked')).toBeInTheDocument();

      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Release Contínua' } });
      fireEvent.click(screen.getByLabelText('startingPointDefault'));
      await clickButtonAndWaitFor('next', 'balanceGoal');
      fireEvent.click(await screen.findByText('end', { selector: 'button' }));

      await waitFor(() => expect(productQuery.createProductRelease).toHaveBeenCalledTimes(1));
      const submittedPayload = (productQuery.createProductRelease as jest.Mock).mock.calls[0][2];
      expect(submittedPayload).not.toHaveProperty('start_at');
    });

    it('permite editar start_at e envia o valor informado quando é a primeira release', async () => {
      (productQuery.getNextReleaseStartDate as jest.Mock).mockResolvedValueOnce({
        data: {
          next_start_at: null,
          has_previous_release: false,
        },
      });
      (productQuery.createProductRelease as jest.Mock).mockClear();

      await act(async () => {
        render(<ReleaseCreation />);
      });

      const startInput = screen.getByTestId('inicio-release') as HTMLInputElement;
      const endInput = screen.getByTestId('fim-release') as HTMLInputElement;
      expect(startInput).not.toBeDisabled();

      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Primeira Release' } });
      fireEvent.change(startInput, { target: { value: '2026-06-01' } });
      fireEvent.change(endInput, { target: { value: '2026-06-10' } });
      expect(startInput.value).toBe('2026-06-01');

      fireEvent.click(screen.getByLabelText('startingPointDefault'));
      await clickButtonAndWaitFor('next', 'balanceGoal');
      fireEvent.click(await screen.findByText('end', { selector: 'button' }));

      await waitFor(() => expect(productQuery.createProductRelease).toHaveBeenCalledTimes(1));
      const submittedPayload = (productQuery.createProductRelease as jest.Mock).mock.calls[0][2];
      expect(submittedPayload).toHaveProperty('start_at', '2026-06-01');
    });

    it('ajusta end_at quando next_start_at é posterior ao fim padrão e mantém editável se consulta falhar', async () => {
      (productQuery.getNextReleaseStartDate as jest.Mock).mockResolvedValueOnce({
        data: {
          next_start_at: '2099-06-11T00:00:00',
          has_previous_release: true,
        },
      });

      const { unmount } = render(<ReleaseCreation />);
      await waitFor(() => {
        expect((screen.getByTestId('inicio-release') as HTMLInputElement).value).toBe('2099-06-11');
      });
      expect((screen.getByTestId('fim-release') as HTMLInputElement).value).toBe('2099-06-18');
      unmount();

      (productQuery.getNextReleaseStartDate as jest.Mock).mockRejectedValueOnce(new Error('network error'));
      render(<ReleaseCreation />);
      await waitFor(() => {
        expect(screen.getByTestId('inicio-release')).not.toBeDisabled();
      });
    });

    it('revalida cache da lista de releases após criar nova release (BUG36.02)', async () => {
      const releaseListRequest = {
        url: '/v1/organizations/org/products/123/release/',
        method: 'get',
      };
      (productQuery.getReleaseList as jest.Mock).mockReturnValue(releaseListRequest);
      (productQuery.getNextReleaseStartDate as jest.Mock).mockResolvedValueOnce({
        data: { next_start_at: null, has_previous_release: false },
      });
      (mutate as jest.Mock).mockClear();

      await act(async () => {
        render(<ReleaseCreation />);
      });

      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Release Atualiza Lista' } });
      fireEvent.click(screen.getByLabelText('startingPointDefault'));
      await clickButtonAndWaitFor('next', 'balanceGoal');
      fireEvent.click(await screen.findByText('end', { selector: 'button' }));

      await waitFor(() => expect(productQuery.createProductRelease).toHaveBeenCalled());
      await waitFor(() => {
        expect(mutate).toHaveBeenCalledWith(JSON.stringify(releaseListRequest));
      });
    });

    it('conclui criação com sucesso e navega para a lista mesmo se a revalidação do cache falhar (BUG36.04)', async () => {
      const releaseListRequest = {
        url: '/v1/organizations/org/products/123/release/',
        method: 'get',
      };
      (productQuery.getReleaseList as jest.Mock).mockReturnValue(releaseListRequest);
      (productQuery.getNextReleaseStartDate as jest.Mock).mockResolvedValueOnce({
        data: { next_start_at: null, has_previous_release: false },
      });
      (productQuery.createProductRelease as jest.Mock).mockClear();
      (mutate as jest.Mock).mockRejectedValueOnce(new Error('Falha ao revalidar lista'));
      mockPush.mockClear();

      const toastSuccess = jest.spyOn(toast, 'success');
      const toastError = jest.spyOn(toast, 'error');
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
      toastSuccess.mockClear();
      toastError.mockClear();
      consoleError.mockClear();

      try {
        await act(async () => {
          render(<ReleaseCreation />);
        });

        fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Release Sem Revalidacao' } });
        fireEvent.click(screen.getByLabelText('startingPointDefault'));
        await clickButtonAndWaitFor('next', 'balanceGoal');
        fireEvent.click(await screen.findByText('end', { selector: 'button' }));

        await waitFor(() => expect(productQuery.createProductRelease).toHaveBeenCalledTimes(1));
        await waitFor(() => {
          expect(mockPush).toHaveBeenCalledWith('/products/org-123-prod-456/releases/');
        });

        expect(toastSuccess).toHaveBeenCalledWith('releaseCreated', { autoClose: 6000 });
        expect(toastError).not.toHaveBeenCalled();
        expect(consoleError).toHaveBeenCalled();
      } finally {
        toastSuccess.mockRestore();
        toastError.mockRestore();
        consoleError.mockRestore();
      }
    });

    it('não chama updateReleaseEndDate ao confirmar modal de conflito e envia close_active_release na criação (BUG36.01)', async () => {
      const mockError = new Error('Erro ao verificar release') as any;
      mockError.response = {
        data: {
          detail: dateErrorMsg,
          release: { id: 123 },
        },
      };
      (productQuery.getIsReleaseValid as jest.Mock).mockRejectedValueOnce(mockError);
      (productQuery.updateReleaseEndDate as jest.Mock).mockClear();
      (productQuery.createProductRelease as jest.Mock).mockClear();

      await act(async () => {
        render(<ReleaseCreation />);
      });

      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Release Conflito Atômico' } });
      fireEvent.click(screen.getByLabelText('startingPointDefault'));
      fireEvent.click(screen.getByText(/Next/i));

      fireEvent.click(await screen.findByTestId('confirmBtnClick'));

      await waitFor(() => expect(screen.queryByTestId('confirmBtnClick')).not.toBeInTheDocument());
      expect(productQuery.updateReleaseEndDate).not.toHaveBeenCalled();

      expect(await screen.findByText('balanceGoal')).toBeInTheDocument();
      fireEvent.click(await screen.findByText('end', { selector: 'button' }));

      await waitFor(() => expect(productQuery.createProductRelease).toHaveBeenCalledTimes(1));
      const submittedPayload = (productQuery.createProductRelease as jest.Mock).mock.calls[0][2];
      expect(submittedPayload).toHaveProperty('close_active_release', true);
    });

    it('permite optar por encerrar release em andamento quando next_start_at > hoje e envia close_active_release=true (BUG36.01)', async () => {
      const { format } = jest.requireActual('date-fns');
      const todayStr = format(new Date(), 'yyyy-MM-dd');
      (productQuery.getNextReleaseStartDate as jest.Mock).mockResolvedValueOnce({
        data: {
          next_start_at: '2099-06-11T00:00:00',
          has_previous_release: true,
        },
      });
      (productQuery.createProductRelease as jest.Mock).mockClear();

      await act(async () => {
        render(<ReleaseCreation />);
      });

      const closeCheckbox = await screen.findByTestId('close-active-release-checkbox');
      fireEvent.click(closeCheckbox);

      const startInput = screen.getByTestId('inicio-release') as HTMLInputElement;
      expect(startInput.value).toBe(todayStr);

      fireEvent.change(screen.getByTestId('apelido-release'), { target: { value: 'Release Encerra Ativa' } });
      fireEvent.click(screen.getByLabelText('startingPointDefault'));
      await clickButtonAndWaitFor('next', 'balanceGoal');
      fireEvent.click(await screen.findByText('end', { selector: 'button' }));

      await waitFor(() => expect(productQuery.createProductRelease).toHaveBeenCalledTimes(1));
      const submittedPayload = (productQuery.createProductRelease as jest.Mock).mock.calls[0][2];
      expect(submittedPayload).not.toHaveProperty('start_at');
      expect(submittedPayload).toHaveProperty('close_active_release', true);
    });
  });
});
