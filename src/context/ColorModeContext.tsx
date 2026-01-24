import { createContext, useState, useMemo, useContext, type ReactNode } from 'react';
import { createTheme, ThemeProvider, CssBaseline, type PaletteMode } from '@mui/material';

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

    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode,
                    ...(mode === 'light'
                        ? {
                            // Light mode palette customization
                            primary: {
                                main: '#1976d2',
                            },
                            background: {
                                default: '#f4f6f8',
                                paper: '#ffffff',
                            },
                        }
                        : {
                            // Dark mode palette customization
                            primary: {
                                main: '#90caf9',
                            },
                            background: {
                                default: '#121212',
                                paper: '#1e1e1e',
                            },
                        }),
                },
            }),
        [mode],
    );

    return (
        <ColorModeContext.Provider value={colorMode}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ColorModeContext.Provider>
    );
};
