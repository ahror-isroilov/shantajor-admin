import {useEffect} from "react";
import type React from "react";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {RouterProvider, createRouter} from "@tanstack/react-router";
import {Toaster} from "sonner";
import WebApp from "@twa-dev/sdk";
import {AuthProvider, useAuth} from "@/lib/auth";
import {ThemeProvider} from "@/lib/theme";
import {routeTree} from "./routeTree.gen";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 2,
            retry: 1,
            refetchOnWindowFocus: false,
        },
    },
});

const router = createRouter({
    routeTree,
    context: {auth: undefined!},
    defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}

function InnerApp() {
    const auth = useAuth();
    return <RouterProvider router={router} context={{auth}}/>;
}

export function App() {
    useEffect(() => {
        if (WebApp.initData) {
            WebApp.ready();
            WebApp.expand();
        }
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <ThemeProvider>
                    <InnerApp/>
                    <Toaster
                        position="bottom-center"
                        duration={2000}
                        style={{
                            // Sit above the floating bottom nav + the home indicator (§10.4, §6).
                            bottom: "calc(env(safe-area-inset-bottom, 0px) + 88px)",
                        } as React.CSSProperties}
                        toastOptions={{
                            style: {
                                background: "var(--bg-elevated)",
                                border: "1px solid var(--border)",
                                borderRadius: "14px",
                                boxShadow: "var(--elevation-md)",
                                fontFamily: "var(--font-sans)",
                                color: "var(--text-primary)",
                            },
                        }}
                    />
                </ThemeProvider>
            </AuthProvider>
        </QueryClientProvider>
    );
}