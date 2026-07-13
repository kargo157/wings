import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
    createTheme,
    CssBaseline,
    responsiveFontSizes,
    ThemeProvider,
    type PaletteMode,
} from '@mui/material';
import type { } from '@mui/x-data-grid/themeAugmentation';

type ColorModeContextType = {
    toggleColorMode: () => void;
    mode: PaletteMode;
};

export const ColorModeContext = createContext<ColorModeContextType>({
    toggleColorMode: () => { },
    mode: 'light',
});

export const useColorMode = () => useContext(ColorModeContext);

export const ColorModeProvider = ({ children }: { children: ReactNode }) => {
    const [mode, setMode] = useState<PaletteMode>('dark');

    const colorMode = useMemo(
        () => ({
            toggleColorMode: () => {
                setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
            },
            mode,
        }),
        [mode],
    );

    const theme = useMemo(() => {
        const baseTheme = createTheme({
            palette: {
                mode,
                ...(mode === 'dark' ? {
                    primary: {
                        main: '#6366F1', // Indigo 500
                        light: '#818CF8',
                        dark: '#4F46E5',
                    },
                    secondary: {
                        main: '#EC4899', // Pink 500
                    },
                    background: {
                        default: '#0F172A', // Slate 900
                        paper: '#1E293B',    // Slate 800
                    },
                    text: {
                        primary: '#F8FAFC',
                        secondary: '#94A3B8',
                    },
                    divider: 'rgba(255, 255, 255, 0.05)',
                } : {
                    primary: {
                        main: '#4F46E5',
                    },
                    background: {
                        default: '#F8FAFC',
                        paper: '#FFFFFF',
                    },
                }),
            },
            shape: {
                borderRadius: 12,
            },
            typography: {
                fontFamily: '"Outfit", "Roboto", "Helvetica", "Arial", sans-serif',
                h4: {
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                },
                h5: {
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                },
                h6: {
                    fontWeight: 600,
                },
                button: {
                    textTransform: 'none',
                    fontWeight: 600,
                },
            },
            components: {
                MuiCssBaseline: {
                    styleOverrides: {
                        body: {
                            scrollbarColor: mode === 'dark' ? '#6366F1 #0F172A' : '#A5B4FC #F1F5F9',
                            '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
                                width: '8px',
                                height: '8px',
                            },
                        },
                    },
                },
                MuiPaper: {
                    styleOverrides: {
                        root: {
                            backgroundImage: 'none',
                            border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.05)',
                        },
                        elevation1: {
                            boxShadow: mode === 'dark' ? '0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.1)' : '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                        },
                    },
                },
                MuiButton: {
                    styleOverrides: {
                        root: {
                            borderRadius: '10px',
                            padding: '8px 20px',
                            transition: 'all 0.2s ease-in-out',
                            '&:hover': {
                                transform: 'translateY(-1px)',
                                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                            },
                        },
                        containedPrimary: {
                            background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
                        },
                    },
                },
                MuiAppBar: {
                    styleOverrides: {
                        root: {
                            backgroundColor: mode === 'dark' ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.8)',
                            backdropFilter: 'blur(12px)',
                            borderBottom: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.05)',
                            elevation: 0,
                            boxShadow: 'none',
                        },
                    },
                },
                MuiDialog: {
                    styleOverrides: {
                        paper: {
                            borderRadius: '24px',
                            padding: '8px',
                            backgroundColor: mode === 'dark' ? '#1E293B' : '#FFFFFF',
                            backgroundImage: 'none',
                        },
                    },
                },
                MuiCard: {
                    styleOverrides: {
                        root: {
                            borderRadius: '20px',
                            overflow: 'hidden',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&:hover': {
                                transform: 'translateY(-4px)',
                                boxShadow: mode === 'dark' ? '0 20px 25px -5px rgba(0, 0, 0, 0.3)' : '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            },
                        },
                    },
                },
                MuiTextField: {
                    styleOverrides: {
                        root: {
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '12px',
                            },
                        },
                    },
                },
                MuiDataGrid: {
                    styleOverrides: {
                        root: {
                            border: 'none',
                            backgroundColor: mode === 'dark' ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.4)',
                            borderRadius: '16px',
                            '& .MuiDataGrid-columnHeaders': {
                                backgroundColor: mode === 'dark' ? 'rgba(15, 23, 42, 0.5)' : 'rgba(248, 250, 252, 0.5)',
                                borderBottom: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.05)',
                                '& .MuiDataGrid-columnHeaderTitle': {
                                    fontWeight: 700,
                                    color: mode === 'dark' ? '#94A3B8' : '#64748B',
                                    fontSize: '0.75rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em',
                                },
                            },
                            '& .MuiDataGrid-cell': {
                                borderBottom: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.03)' : '1px solid rgba(0, 0, 0, 0.03)',
                                py: 1,
                            },
                            '& .MuiDataGrid-row': {
                                transition: 'background-color 0.2s ease',
                                '&:hover': {
                                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                },
                                '&.Mui-selected': {
                                    backgroundColor: mode === 'dark' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(79, 70, 229, 0.04)',
                                    '&:hover': {
                                        backgroundColor: mode === 'dark' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(79, 70, 229, 0.08)',
                                    },
                                },
                            },
                            '& .MuiDataGrid-footerContainer': {
                                borderTop: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.05)',
                            },
                        },
                    },
                },
            },
        });

        return responsiveFontSizes(baseTheme, {
            breakpoints: ['xs', 'sm', 'md'],
            factor: 2.2,
        });
    }, [mode]);

    return (
        <ColorModeContext.Provider value={colorMode}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ColorModeContext.Provider>
    );
};
