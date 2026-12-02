import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../theme';
import Profile from '../auth/Profile';
import { authApi, inventoryApi, reportsApi, assistantApi } from '../services/api';

jest.mock('../services/api', () => ({
  authApi: { updateMe: jest.fn() },
  inventoryApi: { list: jest.fn() },
  reportsApi: { mine: jest.fn() },
  assistantApi: { history: jest.fn() },
}));

const USER = {
  username: 'Ram Mahto', email: 'ram@example.com', phoneNumber: '9876543210', userType: 'Farmer', role: 'user',
  farmId: null, preferredCrops: [], aadharId: 'XXXX-XXXX-9087', panCardNumber: null, createdAt: '2026-11-01T00:00:00Z',
};

beforeEach(() => {
  jest.clearAllMocks();
  inventoryApi.list.mockResolvedValue([{ quantity: 10, price: 100 }, { quantity: 5, price: 50 }]);
  reportsApi.mine.mockResolvedValue([{ status: 'open' }, { status: 'resolved' }, { status: 'in_review' }]);
  assistantApi.history.mockResolvedValue({ items: [{}, {}] });
});

const renderProfile = (user = USER) => render(
  <ThemeProvider theme={theme}><MemoryRouter><Profile userDetails={user} /></MemoryRouter></ThemeProvider>,
);

it('shows the user, masked IDs and a completeness hint', () => {
  renderProfile();
  expect(screen.getAllByText('Ram Mahto').length).toBeGreaterThan(0);
  expect(screen.getByText('XXXX-XXXX-9087')).toBeInTheDocument();
  expect(screen.getByText(/Member since November 2026/)).toBeInTheDocument();
  expect(screen.getByText(/Profile 60% complete/)).toBeInTheDocument();
});

it('hides the completeness bar when the profile is complete', () => {
  renderProfile({ ...USER, farmId: 'JH12345678', preferredCrops: ['Rice'] });
  expect(screen.queryByText(/% complete/)).toBeNull();
  expect(screen.getByText('Rice')).toBeInTheDocument();
});

it('summarises activity from the API', async () => {
  renderProfile();
  expect(await screen.findByText('Stock worth about ₹1,250')).toBeInTheDocument();
  expect(screen.getByText('2 awaiting an officer')).toBeInTheDocument();
  expect(screen.getByText('3')).toBeInTheDocument();
});

it('says when activity could not load', async () => {
  inventoryApi.list.mockRejectedValue(new Error('down'));
  renderProfile();
  expect(await screen.findByText('Could not load')).toBeInTheDocument();
});

it('stays in edit mode after clicking Edit profile (regression)', async () => {
  renderProfile();
  fireEvent.click(screen.getByRole('button', { name: /Edit profile/ }));
  expect(await screen.findByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  expect(authApi.updateMe).not.toHaveBeenCalled();
});

it('validates fields before saving', () => {
  renderProfile();
  fireEvent.click(screen.getByRole('button', { name: /Edit profile/ }));
  fireEvent.change(screen.getByLabelText(/Mobile number/), { target: { value: '12345' } });
  fireEvent.change(screen.getByLabelText(/Farmer ID \(AgriStack\)/), { target: { value: 'bad id' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(screen.getByText(/10-digit Indian mobile number/)).toBeInTheDocument();
  expect(screen.getByText(/Farmer ID has 11 digits/)).toBeInTheDocument();
  expect(authApi.updateMe).not.toHaveBeenCalled();
});

it('sends only changed fields and upper-cases the farm ID', async () => {
  authApi.updateMe.mockResolvedValue({});
  renderProfile();
  fireEvent.click(screen.getByRole('button', { name: /Edit profile/ }));
  fireEvent.change(screen.getByLabelText(/Farmer ID \(AgriStack\)/), { target: { value: 'jh12345678' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(authApi.updateMe).toHaveBeenCalledWith({ farmId: 'JH12345678' }));
  expect(await screen.findByText('Profile saved')).toBeInTheDocument();
});

it('closes without a request when nothing changed', () => {
  renderProfile();
  fireEvent.click(screen.getByRole('button', { name: /Edit profile/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(authApi.updateMe).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: /Edit profile/ })).toBeInTheDocument();
});

it('shows the server error and stays in edit mode', async () => {
  authApi.updateMe.mockRejectedValue(new Error('Username taken'));
  renderProfile();
  fireEvent.click(screen.getByRole('button', { name: /Edit profile/ }));
  fireEvent.change(screen.getByLabelText(/^Name/), { target: { value: 'Ram K' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(await screen.findByText('Username taken')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
});
