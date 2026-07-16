import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type SidebarContextType = {
    collapsed: boolean;
    toggleCollapsed: () => void;
};

const STORAGE_KEY = 'wings-sidebar-collapsed';

export const SIDEBAR_WIDTH_EXPANDED = 240;
export const SIDEBAR_WIDTH_COLLAPSED = 72;

const SidebarContext = createContext<SidebarContextType>({
    collapsed: false,
    toggleCollapsed: () => {},
});

export const useSidebar = () => useContext(SidebarContext);

export const SidebarProvider = ({ children }: { children: ReactNode }) => {
    const [collapsed, setCollapsed] = useState<boolean>(() => {
        try {
            return localStorage.getItem(STORAGE_KEY) === '1';
        } catch {
            return false;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
        } catch {
            // localStorage unavailable — collapse state just won't persist
        }
    }, [collapsed]);

    return (
        <SidebarContext.Provider value={{ collapsed, toggleCollapsed: () => setCollapsed((c) => !c) }}>
            {children}
        </SidebarContext.Provider>
    );
};
