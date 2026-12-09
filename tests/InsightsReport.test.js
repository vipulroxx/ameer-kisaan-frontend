import React from 'react';
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);
import InsightsReport from '../admin/InsightsReport';
import { adminApi } from '../services/api';
import { LanguageProvider } from '../i18n';

jest.mock('../services/api', () => ({ adminApi: { insights: jest.fn(), insightsHistory: jest.fn() } }));

const top = (o) => Object.entries(o).map(([key, count]) => ({ key, count }));
const REPORT = {
  day: '2026-12-10', generatedAt: '2026-12-10T05:00:00+00:00',
  users: { total: 42, farmers: 40, admins: 2, disabled: 0, newToday: 3, new7d: 9, new30d: 30, byType: top({ Farmer: 42 }),
    withPhonePct: 50, withFarmerIdPct: 20, profileCompletePct: 15, preferredCrops: top({ rice: 30, wheat: 12 }) },
  activity: { dailyActive: 12, weeklyActive: 25, monthlyActive: 35, stickinessPct: 34.3, activeOfAllPct: 83.3, logins: 10, failedLogins: 1,
    lockedAccounts: 0, registrations: 3, deletedAccounts: 0, aiBlocked: 0, events: top({ 'auth.login': 10 }) },
  ai: { questionsToday: 17, questions7d: 80, askersToday: 9, askers7d: 20, conversationsToday: 11, perAskerToday: 1.9, hindiPct: 76,
    groundedPct7d: 82, topics7d: top({ pest: 20, weather: 10 }), cropsAsked7d: top({ rice: 25 }), tools7d: top({ guides: 70 }),
    sources7d: top({ guide: 70, farm: 5 }), gaps7d: ['How to grow dragon fruit?'] },
  crops: { active: 15, finished: 2, acres: 31.5, farmersTracking: 12, needAttention: 2, startedLast7d: 4,
    byCrop: [{ crop: 'rice', cycles: 10, acres: 25, farmers: 9 }], bySeason: top({ kharif: 10 }),
    byDistrict: [{ district: 'Ranchi', cycles: 8, acres: 20 }], harvestNext30d: [{ crop: 'rice', cycles: 4, acres: 8, from: '2026-12-20' }],
    expectedValue: { rows: [{ crop: 'rice', acres: 25, quintals: 300, grossRs: 710700, costRs: 500000, netRs: 210700, pricePerQ: 2369, yieldPerAcre: 12, priceBasis: 'MSP 2025-26' }],
      totals: { quintals: 300, grossRs: 710700, costRs: 500000, netRs: 210700 }, note: 'Estimates.' } },
  inventory: { items: 8, farmers: 5, valueRs: 120000, byCategory: [{ category: 'produce', items: 5, valueRs: 100000 }],
    produce: [{ product: 'Paddy', unit: 'quintal', quantity: 40 }] },
  reports: { total: 6, newToday: 1, byStatus: top({ open: 3, resolved: 3 }), open: 3, openOver7d: 1, oldestOpenDays: 9, urgentOpen: 1,
    avgResolveHours: 30, byCategory: top({ pest: 4 }), bySeverity: top({ high: 1 }), byDistrict: top({ Ranchi: 4 }), byCrop: top({ Rice: 4 }) },
  forum: { posts: 10, replies: 14, likes: 30, postsToday: 2, repliesToday: 5, posters7d: 4, unanswered7d: 1, topPosts7d: [{ text: 'Neem oil works', likes: 6 }] },
  platform: { runningCostRs: 0, revenueRs: 0, aiRequestsToday: 120, aiRequestsCap: 900, aiRequestsUsedPct: 13.3, aiTokensToday: 40000,
    aiTokensCap: 180000, aiTokensUsedPct: 22.2, embeddingsToday: 130, embeddingsCap: 900, note: 'Free plans only.' },
  trend: Array.from({ length: 14 }, (_, i) => ({ day: `2026-11-${String(27 + i).padStart(2, '0')}`, signups: i, active: i, questions: i, reports: 0, cropsStarted: 0 })),
  alerts: [{ level: 'high', en: '1 serious problem report(s) are still open.', hi: '1 गंभीर शिकायतें अभी खुली हैं।' }],
};

beforeAll(() => {
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
});

beforeEach(() => {
  window.localStorage.setItem('ak-lang', 'en');
  adminApi.insights.mockResolvedValue(REPORT);
  adminApi.insightsHistory.mockResolvedValue({ items: [{ day: '2026-12-09', users: 39, dailyActive: 10, aiQuestions: 15, activeCrops: 14, expectedNetRs: 200000, openReports: 2 }] });
});

it('shows the headline numbers, alerts, profit estimate and saved days', async () => {
  const { container } = render(<LanguageProvider><InsightsReport /></LanguageProvider>);
  expect((await screen.findAllByText('Registered users')).length).toBeGreaterThan(0);
  expect(screen.getAllByText('42').length).toBeGreaterThan(0);
  expect(screen.getByText('1 serious problem report(s) are still open.')).toBeInTheDocument();
  expect(screen.getAllByText('₹2,10,700').length).toBeGreaterThan(0);
  expect(screen.getByText('How to grow dragon fruit?')).toBeInTheDocument();
  expect(await screen.findByRole('button', { name: '2026-12-09' })).toBeInTheDocument();
  expect(await axe(container)).toHaveNoViolations();
});
