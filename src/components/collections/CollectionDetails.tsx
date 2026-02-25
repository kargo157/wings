import { type FC } from 'react';
import { Alert, AlertTitle, Box, CircularProgress, Typography } from '@mui/material';
import type { CollectionOrderView, CollectionSummary } from '../../api/generated/models';
import { useGetApiCollections } from '../../api/generated/collections/collections';
import CollectionList from './CollectionList';

type CollectionsPayload = {
    data?: CollectionOrderView[];
    summary?: CollectionSummary;
};

const CollectionDetails: FC = () => {
    const { data, isLoading, isError, error } = useGetApiCollections();

    if (isLoading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: 300,
                    flexDirection: 'column',
                    gap: 2,
                }}
            >
                <CircularProgress size={48} />
                <Typography variant='body2' color='text.secondary'>
                    Loading collections...
                </Typography>
            </Box>
        );
    }

    if (isError) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity='error'>
                    <AlertTitle>Error Loading Collections</AlertTitle>
                    {error instanceof Error ? error.message : 'Failed to load collections. Please try again.'}
                </Alert>
            </Box>
        );
    }

    const payload = (data as unknown as CollectionsPayload | undefined) || undefined;
    const collections = payload?.data ?? [];
    const summary = payload?.summary;

    return (
        <Box sx={{ width: '100%' }}>
            <CollectionList collections={collections} summary={summary} />
        </Box>
    );
};

export default CollectionDetails;
