import React from 'react';

interface PlaceholderPageProps {
    moduleName: string;
}

export function PlaceholderPage({ moduleName }: PlaceholderPageProps) {
    console.log('[PlaceholderPage.tsx] Component rendered for module:', moduleName);
    return (
        <main className="pt-14 px-4">
            <div className="max-w-4xl mx-auto py-16 text-center">
                <h2 className="text-3xl font-bold text-gray-600 dark:text-gray-300 mb-4">
                    {moduleName.charAt(0).toUpperCase() + moduleName.slice(1)} Module
                </h2>
                <p className="text-gray-500 dark:text-gray-400">
                    This module is under development. Please use the Motor, Dashboard, or Accounts modules for active features.
                </p>
            </div>
        </main>
    );
}