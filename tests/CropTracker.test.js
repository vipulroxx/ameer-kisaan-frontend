import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CropTracker from '../dashboard/CropTracker';
import { cropsApi } from '../services/api';

jest.mock('../services/api', () => ({
  cropsApi: { calendar: jest.fn(), list: jest.fn(), create: jest.fn(), recordStage: jest.fn(), removeStage: jest.fn(), submit: jest.fn(), remove: jest.fn() },
}));

const N = (en) => ({ en, hi: en });
const CROP = { key: 'rice', name: N('Rice (paddy)'), season: 'kharif', group: 'cereal', varieties: 'MTU 7029', stages: [] };
const stage = (key, extra) => ({ stage: key, name: N(key), start: 5, end: 10, status: 'upcoming', observedOn: null, ...extra });
const cycle = (over) => ({
  id: 'c1', crop: 'rice', sownOn: '2026-07-01', areaAcres: 2, dayAfterSowing: 30, recorded: 0, total: 3, submittedStages: 0,
  canSubmit: false, blockingStages: ['germination'],
  stages: [stage('germination', { status: 'overdue', advice: N('Re-sow gaps') }), stage('tillering'), stage('harvest')],
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  cropsApi.calendar.mockResolvedValue({ crops: [CROP], districts: [] });
});

it('blocks sending until the required stages are recorded and shows the advice', async () => {
  cropsApi.list.mockResolvedValue([cycle()]);
  render(<CropTracker />);
  expect(await screen.findByText('Re-sow gaps')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Send to agriculture officer/ })).toBeDisabled();
  expect(screen.getByText(/To send, first record: germination/)).toBeInTheDocument();
  // Only the next stage can be recorded.
  expect(screen.getAllByRole('button', { name: /Record this stage/ })).toHaveLength(1);
});

it('sends once the server allows it and not twice for the same stages', async () => {
  const ready = cycle({
    recorded: 1, canSubmit: true, blockingStages: [],
    stages: [stage('germination', { status: 'on_time', observedOn: '2026-07-07', day: 6 }), stage('tillering'), stage('harvest')],
  });
  cropsApi.list.mockResolvedValue([ready]);
  cropsApi.submit.mockResolvedValue({ ...ready, submittedStages: 1 });
  render(<CropTracker />);
  const send = await screen.findByRole('button', { name: /Send to agriculture officer/ });
  expect(send).toBeEnabled();
  expect(screen.getByRole('button', { name: /Remove this stage/ })).toBeInTheDocument();
  fireEvent.click(send);
  await waitFor(() => expect(cropsApi.submit).toHaveBeenCalledWith('c1'));
  expect(await screen.findByText(/Already sent/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Send to agriculture officer/ })).toBeDisabled();
});

it('requires a photo before recording a stage', async () => {
  cropsApi.list.mockResolvedValue([cycle({ stages: [stage('germination', { status: 'due' }), stage('tillering'), stage('harvest')] })]);
  render(<CropTracker />);
  fireEvent.click(await screen.findByRole('button', { name: /Record this stage/ }));
  const save = await screen.findByRole('button', { name: /^Save$/ });
  fireEvent.click(save);
  expect(await screen.findByText('Add a photo of the crop.')).toBeInTheDocument();
  expect(cropsApi.recordStage).not.toHaveBeenCalled();
});
