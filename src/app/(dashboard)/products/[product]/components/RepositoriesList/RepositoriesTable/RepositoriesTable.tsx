import React, { useState, useEffect } from 'react';
import { useRouter } from '@hooks/useRouter';
import { toast } from 'react-toastify';

import { TableContainer, Table, TableCell, TableHead, TableRow, TableBody, IconButton, Box } from '@mui/material';

import { styled } from '@mui/material/styles';
import { useRepositoryContext } from '@contexts/RepositoryProvider';
import { useProductContext } from '@contexts/ProductProvider';
import { useOrganizationContext } from '@contexts/OrganizationProvider';
import { Repository } from '@customTypes/repository';
import SearchButton from '@components/SearchButton';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ConfirmationModal from '@components/ConfirmationModal';
import { FaGithub, FaGitlab, FaBitbucket, FaAws, FaCodeBranch } from 'react-icons/fa';
import { SiSubversion, SiMercurial, SiMicrosoftazure } from "react-icons/si";
import TsqmiBadge from '@app/(dashboard)/products/[product]/repositories/[repository]/components/TsqmiBadge';
import { useProviderTranslation as useTranslation } from '@hooks/useProviderTranslation';
import { useQuery } from '@hooks/useQuery';
import { useRepositoryList } from '@hooks/useRepositoryList';
import { repository as repositoryService } from '@services/repository';
import { getPathId } from '@utils/pathDestructer';

interface Props {
  maxCount?: number;
}

const HoverIcon = styled('span')(() => ({
  cursor: 'pointer',
  transition: 'opacity 0.3s',
  '&:hover': {
    opacity: 0.7,
  },
}));

const platformIcons = {
  'github': () => <FaGithub size="1.5em" />,
  'gitlab': () => <FaGitlab size="1.5em" />,
  'bitbucket': () => <FaBitbucket size="1.5em" />,
  'subversion (SVN)': () => <SiSubversion size="1.5em" />,
  'mercurial': () => <SiMercurial size="1.5em" />,
  'aws code commit': () => <FaAws size="1.5em" />,
  'azure repos': () => <SiMicrosoftazure size="1.5em" />,
  'outros': () => <FaCodeBranch size="1.5em" />,
};

type PlatformKey = keyof typeof platformIcons;

const NO_REPOSITORIES: Repository[] = [];

const RepositoriesTable: React.FC<Props> = ({ maxCount }: Props) => {
  const { currentProduct } = useProductContext();
  const { currentOrganization, } = useOrganizationContext();
  const { repositoriesLatestTsqmi } = useRepositoryContext();
  const router = useRouter();
  const { handleRepositoryAction, loadProduct } = useQuery();

  const [organizationId, productId] = getPathId(router.query?.product as string);
  // a mesma entrada do cache do Layout: ao voltar para a aba, a lista aparece na hora
  const { repositories, mutate: mutateRepositories } = useRepositoryList(organizationId, productId);
  const repositoryList = repositories ?? NO_REPOSITORIES;

  // começa com a lista do cache, para a tabela não piscar vazia ao voltar para a aba
  const [filteredRepositories, setFilteredRepositories] = useState<Repository[]>(repositoryList);
  const [repositoryToDelete, setRepositoryToDelete] = useState<Repository | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmationName, setConfirmationName] = useState('');
  const [errorText, setErrorText] = useState('');


  useEffect(() => {
    if (!currentProduct && organizationId && productId) {
      void loadProduct(organizationId, productId);
    }
  }, []);


  const handleClickRedirects = (id: string) => {
    const path = `/products/${currentOrganization?.id}-${currentProduct?.id}-${currentProduct?.name}/repositories/${id}`;
    router.push(path);
  };

  const getTsqmiValue = (id: number) => repositoriesLatestTsqmi?.results.find(result => result.id === id)?.current_tsqmi

  const getTsqmiUrl = (repoId: number) =>
    repositoryService.getTsqmiBadgeUrl({
      organizationId,
      productId,
      repositoryId: String(repoId),
      entity: 'tsqmi'
    });

  function handleRepositoriesFilter(name: string) {
    if ((name == null || name === '') && repositoryList?.length) {
      setFilteredRepositories([...repositoryList]);
      return;
    }
    const repositoriesWithName =
      repositoryList?.filter((currentRepository: Repository) =>
        currentRepository.name.toLowerCase().includes(name.toLowerCase())
      ) ?? [];

    setFilteredRepositories([...repositoriesWithName]);
  }

  const openDeleteModal = (repository: Repository) => {
    setRepositoryToDelete(repository);
    setShowDeleteModal(true);
    setErrorText('')
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setConfirmationName('');
  };

  const confirmDelete = async () => {
    if (repositoryToDelete && currentOrganization && currentProduct) {
      try {
        const result = await handleRepositoryAction('delete', currentOrganization.id, currentProduct.id, String(repositoryToDelete.id), null);

        if (result.type === 'success') {
          // tira da lista na hora; o handleRepositoryAction já pede a lista nova ao Service
          void mutateRepositories(
            (response) =>
              response && {
                ...response,
                data: { results: response.data.results.filter((repo) => repo.id !== repositoryToDelete.id) }
              },
            { revalidate: false }
          );
          toast.success(t('delete.toast-success'));
        } else {
          toast.error(t('delete.toast-error'));
        }
      } catch (error) {
        console.error('Error deleting repository:', error instanceof Error ? error.message : error);
      }
    }

    setShowDeleteModal(false);
  };

  useEffect(() => {
    setFilteredRepositories((prevState) => {
      const tempRepositoryList = [...repositoryList];

      const prevString = JSON.stringify(prevState);
      const currentString = JSON.stringify(tempRepositoryList);

      if (prevString !== currentString) {
        return tempRepositoryList;
      }

      return prevState;
    });
  }, [repositoryList]);

  const { t } = useTranslation('repositories');

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell style={{ paddingBottom: '35px' }}>{t('table-name')}</TableCell>
            <TableCell align="right" style={{ paddingBottom: '35px' }}>
              <SearchButton onInput={(e) => handleRepositoriesFilter((e.target as HTMLInputElement).value)} label={t('input-placeholder')} />
            </TableCell>
            <TableCell style={{ paddingBottom: '35px' }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredRepositories?.slice(0, maxCount ?? filteredRepositories.length).map((repo) => (
            <TableRow
              hover
              style={{ cursor: 'pointer' }}
              data-testid="repository-row"
              key={repo.id}
              onClick={() => handleClickRedirects(`${repo.id}-${repo.name}`)}
            >
              <TableCell>
                <Box display="flex" alignItems="center">
                  {repo.url ? (
                    <a href={repo.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                      <HoverIcon>
                        {(platformIcons[repo.platform as PlatformKey] ?? platformIcons.outros)()}
                      </HoverIcon>
                    </a>
                  ) : (
                    <HoverIcon>
                      {(platformIcons[repo.platform as PlatformKey] ?? platformIcons.outros)()}
                    </HoverIcon>
                  )}
                  <span data-testid="repo-name" style={{ marginLeft: 10 }}>
                    {repo.name}
                  </span>
                </Box>
              </TableCell>
              <TableCell>
                <TsqmiBadge
                  latestTSQMI={getTsqmiValue(repo.id)}
                  latestTSQMIBadgeUrl={getTsqmiUrl(repo.id)}
                  showCopyButton={false}
                />
              </TableCell>
              {/* o clique nos botões não chega à linha, que leva à tela do projeto */}
              <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                <IconButton
                  aria-label="edit"
                  onClick={() =>
                    router.push(
                      `/products/${currentOrganization?.id}-${currentProduct?.id}/repositories/manage-repository/?id=${repo.id}`
                    )
                  }
                >
                  <EditIcon />
                </IconButton>
                <IconButton aria-label="delete" onClick={() => openDeleteModal(repo)}>
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ConfirmationModal
        open={showDeleteModal}
        onClose={closeDeleteModal}
        itemName={repositoryToDelete?.name ?? ''}
        onConfirm={confirmDelete}
        confirmationName={confirmationName}
        setConfirmationName={setConfirmationName}
        errorText={errorText}
        setErrorText={setErrorText}
      />
    </TableContainer>
  );
};

export default RepositoriesTable;
