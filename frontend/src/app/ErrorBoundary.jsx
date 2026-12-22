import { Component } from "react";

export default class ErrorBoundary extends Component {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        console.error("Page crashed:", error, info.componentStack);
    }

    render() {
        if (!this.state.hasError)
            return this.props.children;

        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
                <h1 className="text-2xl font-semibold">Something went wrong</h1>
                <p>This page could not be displayed.</p>
                <a href="/" className="underline">Go back to the home page</a>
            </main>
        );
    }
}