import React, { useRef, useState } from 'react';
import { useRouter } from '@hooks/useRouter';

import { TableContainer, Table, TableCell, TableHead, TableRow, TableBody, IconButton, Tooltip, Chip } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { toast } from 'react-toastify';
import ConfirmModal from '@components/ConfirmModal/ConfirmModal';
import { productQuery } from '@services/product';
import { refreshReleaseList } from '@hooks/useReleaseList';
import QueryStatsIcon from '@mui/icons-material/QueryStats';

import { useProductContext } from '@contexts/ProductProvider';
import { useOrganizationContext } from '@contexts/OrganizationProvider';
import { IReleases } from '@customTypes/product';
import { formatDate } from '@utils/formatDate';
import { useTranslation } from 'react-i18next';

interface ReleasesTableProps {
  releaseList: IReleases[];
}
function ReleasesTable({ releaseList }: ReleasesTableProps) {
  const { currentProduct } = useProductContext();
  const { currentOrganization } = useOrganizationContext();

  const router = useRouter();
  const { t } = useTranslation('releases');
  const [selectedRelease, setSelectedRelease] = useState<IReleases | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleting = useRef(false);

  const closeModal = () => {
    if (!deleting.current) setSelectedRelease(null);
  };

  const deleteRelease = async () => {
    if (!selectedRelease?.can_delete || deleting.current || !currentOrganization?.id || !currentProduct?.id) return;
    deleting.current = true;
    setIsDeleting(true);
    try {
      await productQuery.deleteRelease(currentOrganization.id, currentProduct.id, selectedRelease.id);
    } catch {
      toast.error(t('delete.error'));
      deleting.current = false;
      setIsDeleting(false);
      return;
    }
    setSelectedRelease(null);
    toast.success(t('delete.success'));
    // Revalidate separately: a refresh failure must not report that DELETE failed.
    try {
      await refreshReleaseList(currentOrganization.id, currentProduct.id);
    } catch {
      toast.error(t('delete.refreshError'));
    } finally {
      deleting.current = false;
      setIsDeleting(false);
    }
  };

  const handleClickCell = (path: string) => {
    router.push(`/products/${currentOrganization?.id}-${currentProduct?.id}-${currentProduct?.name}/releases/${path}`);
  };

  return (
    <>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('table.name')}</TableCell>
              <TableCell>{t('table.startDate')}</TableCell>
              <TableCell>{t('table.endDate')}</TableCell>
              <TableCell>{t('table.details')}</TableCell>
              <TableCell>{t('delete.action')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {releaseList?.map((release) => (
              <TableRow
                key={release.id}
                hover
                onClick={() => handleClickCell(`${release?.id}`)}
                style={{ cursor: 'pointer' }}
                data-testid="repository-row"
              >
                <TableCell>
                  {release.release_name}
                  {release.is_active === true && <Chip label={t('table.active')} color="success" size="small" sx={{ ml: 1 }} />}
                </TableCell>
                <TableCell>{formatDate(release?.start_at)}</TableCell>
                <TableCell>{formatDate(release?.end_at)}</TableCell>
                <TableCell>
                  <Tooltip title={t('table.details')}>
                    <IconButton aria-label="access-release" color="primary">
                      <QueryStatsIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
                <TableCell onClick={(event) => event.stopPropagation()}>
                  <Tooltip title={release.can_delete === true ? t('delete.action') : t('delete.blocked')}>
                    <span>
                      <IconButton
                        aria-label={t('delete.label', { name: release.release_name })}
                        color="error"
                        disabled={release.can_delete !== true || isDeleting}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (release.can_delete === true) setSelectedRelease(release);
                        }}
                      >
                        <DeleteOutlineIcon />
                      </IconButton>
                    </span>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <ConfirmModal
        isModalOpen={selectedRelease !== null}
        setIsModalOpen={closeModal}
        text={t('delete.confirmation', { name: selectedRelease?.release_name })}
        btnConfirmText={isDeleting ? t('delete.pending') : t('delete.action')}
        btnDismissText={t('delete.cancel')}
        handleConfirmBtnClick={deleteRelease}
        handleDismissBtnClick={closeModal}
      />
    </>
  );
}

export default ReleasesTable;
