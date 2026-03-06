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
            },
            typography: {
                h4: {
                    fontWeight: 700,
                },
                h5: {
                    fontWeight: 600,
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
