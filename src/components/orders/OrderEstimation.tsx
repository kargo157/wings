import React from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Alert,
  Chip,
} from '@mui/material';
import { henTypeColor } from '../rates/henTypeColors';
import type { OrderEstimation as OrderEstimationModel } from '../../api/generated/models';

interface OrderEstimationProps {
  data?: OrderEstimationModel;
  isLoading?: boolean;
  error?: unknown;
}

const OrderEstimation: React.FC<OrderEstimationProps> = ({
  data,
  isLoading,
  error,
}) => {
  if (isLoading) {
    return (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display='flex' justifyContent='center' alignItems='center' minHeight={200}>
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return (
      <Alert severity='error' sx={{ mb: 3 }}>
        Failed to load daily estimation: {message}
      </Alert>
    );
  }

  const total = data?.total ?? 0;
  const byHenType = data?.byHenType ?? {};

  if (total === 0) {
    return (
      <Alert severity='info' sx={{ mb: 3 }}>
        No orders placed yet
      </Alert>
    );
  }

  const henTypeEntries = Object.entries(byHenType).sort(
    ([, countA], [, countB]) => countB - countA,
  );

  return (
    <Card sx={{ mb: 3 }}>
      <CardHeader
        title='Daily Hen Collection Estimation'
        subheader={`Total: ${total.toLocaleString()} birds`}
        titleTypographyProps={{ variant: 'h6' }}
      />
      <CardContent>
        {henTypeEntries.length > 0 ? (
          <TableContainer>
            <Table size='small'>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'action.hover' }}>
                  <TableCell sx={{ fontWeight: 600 }}>Hen Type</TableCell>
                  <TableCell align='right' sx={{ fontWeight: 600 }}>
                    Bird Count
                  </TableCell>
                  <TableCell align='right' sx={{ fontWeight: 600 }}>
                    % of Total
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {henTypeEntries.map(([henType, count], index) => (
                  <TableRow key={henType} hover>
                    <TableCell>
                      <Chip
                        label={henType}
                        size='small'
                        sx={{
                          backgroundColor: henTypeColor(index),
                          color: 'white',
                          fontWeight: 500,
                        }}
                      />
                    </TableCell>
                    <TableCell align='right'>
                      {count.toLocaleString()}
                    </TableCell>
                    <TableCell align='right'>
                      {((count / total) * 100).toFixed(1)}%
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow sx={{ backgroundColor: 'action.hover' }}>
                  <TableCell sx={{ fontWeight: 600 }}>Total</TableCell>
                  <TableCell align='right' sx={{ fontWeight: 600 }}>
                    {total.toLocaleString()}
                  </TableCell>
                  <TableCell align='right' sx={{ fontWeight: 600 }}>
                    100%
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Typography variant='body2' color='textSecondary'>
            No hen type data available
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default OrderEstimation;
