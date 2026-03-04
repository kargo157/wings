import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
    createTheme,
    CssBaseline,
    responsiveFontSizes,
    ThemeProvider,
    type PaletteMode,
} from '@mui/material';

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
                ...(mode === 'light'
                    ? {
                        primary: {
                            main: '#1f4fa0',
                        },
                        secondary: {
                            main: '#0f766e',
                        },
                        background: {
                            default: '#f4f7fb',
                            paper: '#ffffffcc',
                        },
                    }
                    : {
                        primary: {
                            main: '#9bc6ff',
                        },
                        secondary: {
                            main: '#5eead4',
                        },
                        background: {
                            default: '#0f1319',
                            paper: '#151b23cc',
                        },
                    }),
            },
            shape: {
                borderRadius: 12,
            },
            typography: {
                fontSize: 13,
                htmlFontSize: 15,
                fontFamily: [
                    'Manrope',
                    'IBM Plex Sans',
                    '-apple-system',
                    'BlinkMacSystemFont',
                    'Segoe UI',
                    'sans-serif',
                ].join(','),
                h4: {
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                },
                h5: {
                    fontWeight: 700,
                    letterSpacing: '-0.01em',
                },
                button: {
                    textTransform: 'none',
                    fontWeight: 700,
                    letterSpacing: '0.01em',
                },
            },
            components: {
                MuiButton: {
                    styleOverrides: {
                        root: {
                            borderRadius: 8,
                            minHeight: 36,
                            paddingInline: 12,
                            fontSize: '0.85rem',
                        },
                    },
                },
                MuiPaper: {
                    styleOverrides: {
                        root: {
                            backdropFilter: 'blur(8px)',
                            backgroundImage: 'none',
                        },
                    },
                },
                MuiCard: {
                    styleOverrides: {
                        root: {
                            borderRadius: 12,
                        },
                    },
                },
                MuiCardContent: {
                    styleOverrides: {
                        root: {
                            padding: '16px',
                            '&:last-child': {
                                paddingBottom: '16px',
                            },
                        },
                    },
                },
                MuiTableCell: {
                    styleOverrides: {
                        root: {
                            padding: '8px 12px',
                        },
                    },
                },
                MuiDialogContent: {
                    styleOverrides: {
                        root: {
                            padding: '16px 20px',
                        },
                    },
                },
                MuiContainer: {
                    defaultProps: {
                        maxWidth: 'xl',
                    },
                    styleOverrides: {
                        root: {
                            paddingLeft: 0,
                            paddingRight: 0,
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
