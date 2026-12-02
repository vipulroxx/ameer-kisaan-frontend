import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../theme';
import InventoryManagement from '../ecommerce/InventoryManagement';
import { inventoryApi } from '../services/api';

jest.mock('../services/api', () => ({ inventoryApi: { list: jest.fn(), create: jest.fn(), update: jest.fn(), remove: jest.fn() } }));

const ITEMS = [{
  id: '1', productName: 'Basmati Rice', variety: 'Pusa 1121', quantity: 20, price: 3500,
  harvestDate: '2026-10-01', qualityGrade: 'A', packagingType: 'Jute bag', updatedAt: '2026-11-01',
}];

// MUI's useMediaQuery reads window.matchMedia; emulate a phone or a desktop.
function setWidth(px) {
  window.matchMedia = (query) => {
    const max = /max-width:\s*([\d.]+)px/.exec(query);
    const min = /min-width:\s*([\d.]+)px/.exec(query);
    const matches = (!max || px <= Number(max[1])) && (!min || px >= Number(min[1]));
    return { matches, media: query, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} };
  };
}

beforeEach(() => inventoryApi.list.mockResolvedValue(ITEMS));

const renderInventory = () => render(<ThemeProvider theme={theme}><InventoryManagement /></ThemeProvider>);

it('shows a table on wide screens', async () => {
  setWidth(1280);
  renderInventory();
  expect(await screen.findByText('Basmati Rice')).toBeInTheDocument();
  expect(screen.getByRole('table')).toBeInTheDocument();
});

it('shows cards instead of a table on phones', async () => {
  setWidth(360);
  renderInventory();
  expect(await screen.findByText('Basmati Rice')).toBeInTheDocument();
  expect(screen.queryByRole('table')).toBeNull();
  expect(screen.getByText(/Jute bag/)).toBeInTheDocument();
  expect(screen.getByLabelText('Edit')).toBeInTheDocument();
});

it('explains the empty state', async () => {
  setWidth(1280);
  inventoryApi.list.mockResolvedValue([]);
  renderInventory();
  expect(await screen.findByText(/Nothing recorded yet/)).toBeInTheDocument();
});

it('validates the add-item form before saving', async () => {
  const { fireEvent } = require('@testing-library/react');
  setWidth(1280);
  inventoryApi.list.mockResolvedValue([]);
  inventoryApi.create.mockResolvedValue({ ...ITEMS[0], id: '2', productName: 'Paddy', category: 'produce', unit: 'quintal' });
  renderInventory();
  await screen.findByText(/Nothing recorded yet/);
  fireEvent.click(screen.getByRole('button', { name: /Add item/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByText('Enter a name.')).toBeInTheDocument();
  expect(screen.getByText('Enter a quantity above 0.')).toBeInTheDocument();
  expect(inventoryApi.create).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText(/^Name/), { target: { value: 'Paddy' } });
  fireEvent.change(screen.getByLabelText(/^Variety/), { target: { value: 'MTU 7029' } });
  fireEvent.change(screen.getByLabelText(/^Quantity/), { target: { value: '12' } });
  fireEvent.change(screen.getByLabelText(/^Price per/), { target: { value: '2300' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByText('Paddy');
  expect(inventoryApi.create).toHaveBeenCalledWith(expect.objectContaining({ productName: 'Paddy', category: 'produce', unit: 'quintal', quantity: 12, price: 2300 }));
});
