import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '80vh',
            p: 3,
          }}
        >
          <Paper
            elevation={3}
            sx={{
              p: 5,
              textAlign: 'center',
              maxWidth: 500,
              borderRadius: 4,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'error.main',
            }}
          >
            <ErrorOutlineIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
            <Typography variant='h5' fontWeight={700} gutterBottom>
              Oops! Something went wrong
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ mb: 4 }}>
              The application encountered an unexpected error. We've logged the details and are working to fix it.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button
                variant='contained'
                color='primary'
                onClick={this.handleReload}
                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
              >
                Reload Page
              </Button>
              <Button
                variant='outlined'
                onClick={() => (window.location.href = '/')}
                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
              >
                Go to Dashboard
              </Button>
            </Box>
            {process.env.NODE_ENV === 'development' && (
              <Box sx={{ mt: 4, textAlign: 'left', overflow: 'auto', maxHeight: 200 }}>
                <Typography variant='caption' component='pre' color='error'>
                  {this.state.error?.toString()}
                </Typography>
              </Box>
            )}
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
