import { type FC } from 'react';
import { Box, CircularProgress, Alert, AlertTitle, Typography } from '@mui/material';
import { useGetApiCollections } from '../../api/generated/collections/collections';
import CollectionList from './CollectionList';

const CollectionDetails: FC = () => {
    const { data, isLoading, isError, error } = useGetApiCollections();

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400, flexDirection: 'column', gap: 2 }}>
                <CircularProgress size={48} />
                <Typography variant="body2" color="text.secondary">Loading collections…</Typography>
            </Box>
        );
    }

    if (isError) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity="error">
                    <AlertTitle>Error Loading Collections</AlertTitle>
                    {error instanceof Error ? error.message : 'Failed to load collections. Please try again.'}
                </Alert>
            </Box>
        );
    }

    const collections = (data as any)?.data || [];
    const summary = (data as any)?.summary;

    return (
        <Box sx={{ width: '100%' }}>
            <CollectionList collections={collections} summary={summary} />
        </Box>
    );
};

export default CollectionDetails;
