import {useEffect} from "react";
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
            WebApp.setBackgroundColor("#FFF7F0");
            WebApp.setHeaderColor("#FFF7F0");
        }
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <ThemeProvider>
                    <InnerApp/>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: {
                                background: "var(--color-surface-raised)",
                                backdropFilter: "blur(16px)",
                                border: "1px solid var(--color-border-glass)",
                                borderRadius: "var(--radius-card)",
                                boxShadow: "var(--shadow-glass)",
                                fontFamily: "var(--font-sans)",
                            },
                        }}
                    />
                </ThemeProvider>
            </AuthProvider>
        </QueryClientProvider>
    );
}