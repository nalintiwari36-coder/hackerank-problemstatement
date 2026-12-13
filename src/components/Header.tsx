import React from 'react';
import type { User } from 'firebase/auth';
import { NavTab } from '../types/kora';

interface HeaderProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onExportCsv: () => void;
  exportSuccess: boolean;
  emergencyPaused: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'audit', label: 'Campaign Audit' },
  { id: 'creative', label: 'Creative Intelligence' },
  { id: 'simulator', label: 'What-If Simulator' },
  { id: 'report', label: 'Decision Report' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onExportCsv,
  exportSuccess,
  emergencyPaused,
  theme,
  onToggleTheme,
  user,
  authLoading,
  onSignIn,
  onSignOut,
}) => {
  const userHandle = user?.email ? user.email.split('@')[0] : user?.displayName ?? 'Account';

  return (
    <header className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant sticky top-0 z-20 transition-colors duration-state-change">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md lg:gap-gutter-lg">
        <div className="flex items-center gap-gutter-md shrink-0">
          <div className="w-8 h-8 rounded-[4px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              analytics
            </span>
          </div>
          <div>
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface block whitespace-nowrap">
              Kora Pulse · Autonomous Agent
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block whitespace-nowrap">
              Kora Botanics — Q4 Hydration Serum
            </span>
          </div>
        </div>

        <nav
          aria-label="Primary sections"
          className="flex items-center gap-gutter-xs sm:gap-gutter-sm overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={
                  isActive
                    ? 'px-gutter-md py-gutter-xs rounded-[4px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                    : 'px-gutter-md py-gutter-xs rounded-[4px] border border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {emergencyPaused && (
            <span className="px-gutter-sm py-gutter-xs bg-risk-bg dark:bg-dark-risk-bg text-risk-text dark:text-dark-risk-text rounded-full font-label text-label-sm whitespace-nowrap">
              PAUSED
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface rounded-[4px] border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
            <span className="font-label text-label-lg">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authLoading}
              title={`Signed in as ${user.email ?? 'Google User'} — Click to sign out`}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface rounded-[4px] border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary" aria-hidden="true">
                account_circle
              </span>
              <span className="font-label text-label-lg max-w-[120px] truncate">{userHandle}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary rounded-[4px] border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                login
              </span>
              <span className="font-label text-label-lg">Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary rounded-[4px] border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {exportSuccess ? 'check' : 'download'}
            </span>
            <span className="font-label text-label-lg">
              {exportSuccess ? 'Exported CSV' : 'Export Audit CSV'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
